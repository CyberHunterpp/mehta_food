from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Settings
JWT_SECRET = os.environ.get('JWT_SECRET', 'mehta-food-hub-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create the main app
app = FastAPI(title="Mehta Food Hub API")

# Create router with /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# ============== MODELS ==============

class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    isVeg: bool
    imageUrl: str
    available: bool = True
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MenuItemCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    isVeg: bool
    imageUrl: str
    available: bool = True

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    isVeg: Optional[bool] = None
    imageUrl: Optional[str] = None
    available: Optional[bool] = None

class OrderItem(BaseModel):
    itemId: str
    name: str
    price: float
    quantity: int

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    orderId: str = Field(default_factory=lambda: f"MFH{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:6].upper()}")
    customerName: str
    phone: str
    address: str
    items: List[OrderItem]
    totalAmount: float
    paymentMethod: str
    status: str = "Pending"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customerName: str
    phone: str
    address: str
    items: List[OrderItem]
    totalAmount: float
    paymentMethod: str

class OrderStatusUpdate(BaseModel):
    status: str

class Admin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    password: str
    role: str = "admin"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminLogin(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    token: str
    email: str
    role: str

# ============== HELPER FUNCTIONS ==============

def create_token(email: str, role: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {
        "email": email,
        "role": role,
        "exp": expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

# ============== ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "Mehta Food Hub API is running!"}

# ---------- MENU ROUTES ----------

@api_router.get("/menu", response_model=List[MenuItem])
async def get_menu(category: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["category"] = category
    menu_items = await db.menu_items.find(query, {"_id": 0}).to_list(1000)
    for item in menu_items:
        if isinstance(item.get('createdAt'), str):
            item['createdAt'] = datetime.fromisoformat(item['createdAt'])
    return menu_items

@api_router.get("/menu/{item_id}", response_model=MenuItem)
async def get_menu_item(item_id: str):
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item

@api_router.post("/menu", response_model=MenuItem)
async def create_menu_item(item: MenuItemCreate, auth: dict = Depends(verify_token)):
    menu_item = MenuItem(**item.model_dump())
    doc = menu_item.model_dump()
    doc['createdAt'] = doc['createdAt'].isoformat()
    await db.menu_items.insert_one(doc)
    return menu_item

@api_router.put("/menu/{item_id}", response_model=MenuItem)
async def update_menu_item(item_id: str, item: MenuItemUpdate, auth: dict = Depends(verify_token)):
    update_data = {k: v for k, v in item.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = await db.menu_items.update_one({"id": item_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Menu item not found")
    
    updated = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return updated

@api_router.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, auth: dict = Depends(verify_token)):
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return {"message": "Menu item deleted successfully"}

# ---------- ORDER ROUTES ----------

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate):
    # Validate minimum order
    if order.totalAmount < 500:
        raise HTTPException(status_code=400, detail="Minimum order amount is ₹500")
    
    order_obj = Order(**order.model_dump())
    doc = order_obj.model_dump()
    doc['createdAt'] = doc['createdAt'].isoformat()
    await db.orders.insert_one(doc)
    return order_obj

@api_router.get("/orders", response_model=List[Order])
async def get_orders(auth: dict = Depends(verify_token)):
    orders = await db.orders.find({}, {"_id": 0}).sort("createdAt", -1).to_list(1000)
    for order in orders:
        if isinstance(order.get('createdAt'), str):
            order['createdAt'] = datetime.fromisoformat(order['createdAt'])
    return orders

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = await db.orders.find_one({"orderId": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if isinstance(order.get('createdAt'), str):
        order['createdAt'] = datetime.fromisoformat(order['createdAt'])
    return order

@api_router.put("/orders/{order_id}", response_model=Order)
async def update_order_status(order_id: str, status_update: OrderStatusUpdate, auth: dict = Depends(verify_token)):
    valid_statuses = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"]
    if status_update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    result = await db.orders.update_one(
        {"orderId": order_id},
        {"$set": {"status": status_update.status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    updated = await db.orders.find_one({"orderId": order_id}, {"_id": 0})
    if isinstance(updated.get('createdAt'), str):
        updated['createdAt'] = datetime.fromisoformat(updated['createdAt'])
    return updated

# ---------- AUTH ROUTES ----------

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: AdminLogin):
    admin = await db.admins.find_one({"email": credentials.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, admin['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(admin['email'], admin['role'])
    return TokenResponse(token=token, email=admin['email'], role=admin['role'])

@api_router.get("/auth/verify")
async def verify_auth(auth: dict = Depends(verify_token)):
    return {"valid": True, "email": auth['email'], "role": auth['role']}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============== STARTUP: SEED DATA ==============

@app.on_event("startup")
async def seed_data():
    # Seed admin if not exists
    admin_exists = await db.admins.find_one({"email": "admin@mehtafoodhub.com"})
    if not admin_exists:
        admin = Admin(
            email="admin@mehtafoodhub.com",
            password=hash_password("admin123"),
            role="admin"
        )
        doc = admin.model_dump()
        doc['createdAt'] = doc['createdAt'].isoformat()
        await db.admins.insert_one(doc)
        logger.info("Default admin created: admin@mehtafoodhub.com / admin123")
    
    # Seed menu items if empty
    menu_count = await db.menu_items.count_documents({})
    if menu_count == 0:
        menu_items = [
            # Indian
            {"name": "Butter Chicken", "description": "Creamy tomato-based curry with tender chicken", "price": 260, "category": "Indian", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/7625056/pexels-photo-7625056.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Dal Makhni", "description": "Slow-cooked black lentils in creamy sauce", "price": 160, "category": "Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Paneer Tikka Masala", "description": "Grilled paneer in rich tomato gravy", "price": 260, "category": "Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/9797029/pexels-photo-9797029.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Kadahi Chicken", "description": "Spicy chicken cooked in iron wok", "price": 240, "category": "Indian", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/2611917/pexels-photo-2611917.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Shahi Paneer", "description": "Paneer in rich cashew and cream gravy", "price": 250, "category": "Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/6260921/pexels-photo-6260921.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Malai Kofta", "description": "Cottage cheese dumplings in creamy sauce", "price": 250, "category": "Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/9609844/pexels-photo-9609844.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # South Indian
            {"name": "Masala Dosa", "description": "Crispy crepe with spiced potato filling", "price": 80, "category": "South Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Plain Dosa", "description": "Thin crispy rice crepe", "price": 60, "category": "South Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Idli Sambhar", "description": "Steamed rice cakes with lentil soup", "price": 100, "category": "South Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/4331491/pexels-photo-4331491.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Vada Sambhar", "description": "Crispy lentil fritters with sambhar", "price": 100, "category": "South Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/4331491/pexels-photo-4331491.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Paneer Dosa", "description": "Dosa stuffed with paneer filling", "price": 130, "category": "South Indian", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Chinese
            {"name": "Veg Hakka Noodles", "description": "Stir-fried noodles with vegetables", "price": 120, "category": "Chinese", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chicken Noodles", "description": "Hakka noodles with tender chicken", "price": 160, "category": "Chinese", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Veg Fried Rice", "description": "Stir-fried rice with vegetables", "price": 140, "category": "Chinese", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chilli Chicken", "description": "Spicy Indo-Chinese chicken", "price": 280, "category": "Chinese", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/2611917/pexels-photo-2611917.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Manchurian", "description": "Vegetable balls in tangy sauce", "price": 190, "category": "Chinese", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Pizza
            {"name": "Margherita Pizza", "description": "Classic tomato sauce and mozzarella", "price": 200, "category": "Pizza", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Paneer Tikka Pizza", "description": "Indian flavored pizza with paneer", "price": 280, "category": "Pizza", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chicken Pizza", "description": "Loaded with chicken toppings", "price": 300, "category": "Pizza", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Garlic Bread", "description": "Toasted bread with garlic butter", "price": 120, "category": "Pizza", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Fast Food
            {"name": "Veg Burger", "description": "Crispy veg patty with fresh veggies", "price": 50, "category": "Fast Food", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chicken Burger", "description": "Juicy chicken patty burger", "price": 80, "category": "Fast Food", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "French Fries", "description": "Crispy golden potato fries", "price": 80, "category": "Fast Food", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Cheese Sandwich", "description": "Grilled sandwich with cheese", "price": 110, "category": "Fast Food", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/1647163/pexels-photo-1647163.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Momos
            {"name": "Veg Steam Momos", "description": "Steamed dumplings with veg filling", "price": 70, "category": "Momos", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/6646069/pexels-photo-6646069.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Veg Fried Momos", "description": "Crispy fried veg dumplings", "price": 80, "category": "Momos", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/6646069/pexels-photo-6646069.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chicken Steam Momos", "description": "Steamed chicken dumplings", "price": 80, "category": "Momos", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/6646069/pexels-photo-6646069.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chicken Fried Momos", "description": "Crispy fried chicken momos", "price": 100, "category": "Momos", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/6646069/pexels-photo-6646069.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Pasta
            {"name": "Veg White Pasta", "description": "Creamy white sauce pasta", "price": 200, "category": "Pasta", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/1527603/pexels-photo-1527603.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Veg Red Pasta", "description": "Tangy tomato sauce pasta", "price": 200, "category": "Pasta", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/1527603/pexels-photo-1527603.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Chicken Pasta", "description": "Pasta with grilled chicken", "price": 240, "category": "Pasta", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/1527603/pexels-photo-1527603.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Breakfast
            {"name": "Stuffed Parantha", "description": "Indian flatbread with filling", "price": 40, "category": "Breakfast", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/103124/pexels-photo-103124.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Puri Bhaji", "description": "Fried bread with potato curry", "price": 90, "category": "Breakfast", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/103124/pexels-photo-103124.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Bread Omelette", "description": "Fluffy omelette with toasted bread", "price": 80, "category": "Breakfast", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/103124/pexels-photo-103124.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Masala Omelette", "description": "Spiced Indian style omelette", "price": 60, "category": "Breakfast", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/103124/pexels-photo-103124.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Beverages
            {"name": "Masala Tea", "description": "Indian spiced tea", "price": 20, "category": "Beverages", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Cold Coffee", "description": "Chilled coffee with ice cream", "price": 80, "category": "Beverages", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Mango Shake", "description": "Fresh mango milkshake", "price": 100, "category": "Beverages", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/3625372/pexels-photo-3625372.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Lassi", "description": "Traditional yogurt drink", "price": 60, "category": "Beverages", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/3625372/pexels-photo-3625372.jpeg?auto=compress&cs=tinysrgb&w=800"},
            
            # Biryani
            {"name": "Chicken Biryani", "description": "Aromatic rice with spiced chicken", "price": 240, "category": "Biryani", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/7394819/pexels-photo-7394819.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Veg Biryani", "description": "Fragrant rice with vegetables", "price": 200, "category": "Biryani", "isVeg": True, "imageUrl": "https://images.pexels.com/photos/7394819/pexels-photo-7394819.jpeg?auto=compress&cs=tinysrgb&w=800"},
            {"name": "Hyderabadi Biryani", "description": "Famous Hyderabadi style biryani", "price": 300, "category": "Biryani", "isVeg": False, "imageUrl": "https://images.pexels.com/photos/7394819/pexels-photo-7394819.jpeg?auto=compress&cs=tinysrgb&w=800"},
        ]
        
        for item_data in menu_items:
            item = MenuItem(**item_data)
            doc = item.model_dump()
            doc['createdAt'] = doc['createdAt'].isoformat()
            await db.menu_items.insert_one(doc)
        
        logger.info(f"Seeded {len(menu_items)} menu items")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
