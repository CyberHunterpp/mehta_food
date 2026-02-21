import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Package,
  Utensils,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  ChefHat,
  RefreshCw,
  Search,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
} from "lucide-react";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import useAuthStore from "../store/authStore";
import { toast } from "sonner";

const API_URL = process.env.REACT_APP_BACKEND_URL;

const statusOptions = [
  { value: "Pending", label: "Pending", icon: Clock, color: "text-amber-600 bg-amber-100" },
  { value: "Confirmed", label: "Confirmed", icon: CheckCircle, color: "text-blue-600 bg-blue-100" },
  { value: "Preparing", label: "Preparing", icon: ChefHat, color: "text-purple-600 bg-purple-100" },
  { value: "Out for Delivery", label: "Out for Delivery", icon: Truck, color: "text-orange-600 bg-orange-100" },
  { value: "Delivered", label: "Delivered", icon: CheckCircle, color: "text-green-600 bg-green-100" },
  { value: "Cancelled", label: "Cancelled", icon: XCircle, color: "text-red-600 bg-red-100" },
];

const categoryOptions = [
  "Indian",
  "South Indian",
  "Chinese",
  "Pizza",
  "Fast Food",
  "Momos",
  "Pasta",
  "Breakfast",
  "Beverages",
  "Biryani",
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { token, email, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    price: "",
    category: "Indian",
    isVeg: true,
    imageUrl: "",
    available: true,
  });

  useEffect(() => {
    if (!token) {
      navigate("/admin");
      return;
    }
    fetchData();
  }, [token, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, menuRes] = await Promise.all([
        axios.get(`${API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/menu`),
      ]);
      setOrders(ordersRes.data);
      setMenuItems(menuRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      if (error.response?.status === 401) {
        logout();
        navigate("/admin");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.put(
        `${API_URL}/api/orders/${orderId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(orders.map((o) => (o.orderId === orderId ? { ...o, status } : o)));
      toast.success(`Order ${orderId} updated to ${status}`);
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  const handleAddMenuItem = async () => {
    try {
      const response = await axios.post(
        `${API_URL}/api/menu`,
        { ...newItem, price: parseFloat(newItem.price) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMenuItems([...menuItems, response.data]);
      setShowAddMenu(false);
      setNewItem({
        name: "",
        description: "",
        price: "",
        category: "Indian",
        isVeg: true,
        imageUrl: "",
        available: true,
      });
      toast.success("Menu item added successfully!");
    } catch (error) {
      toast.error("Failed to add menu item");
    }
  };

  const handleUpdateMenuItem = async () => {
    try {
      await axios.put(
        `${API_URL}/api/menu/${editingItem.id}`,
        { ...editingItem, price: parseFloat(editingItem.price) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMenuItems(menuItems.map((m) => (m.id === editingItem.id ? editingItem : m)));
      setEditingItem(null);
      toast.success("Menu item updated!");
    } catch (error) {
      toast.error("Failed to update menu item");
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await axios.delete(`${API_URL}/api/menu/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMenuItems(menuItems.filter((m) => m.id !== itemId));
      toast.success("Menu item deleted!");
    } catch (error) {
      toast.error("Failed to delete menu item");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin");
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.phone.includes(searchQuery)
  );

  const filteredMenu = menuItems.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const statusConfig = statusOptions.find((s) => s.value === status);
    if (!statusConfig) return null;
    const Icon = statusConfig.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
        <Icon className="w-3 h-3" />
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30" data-testid="admin-dashboard">
      {/* Header */}
      <div className="bg-secondary text-white sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold font-['Playfair_Display']">Admin Dashboard</h1>
              <p className="text-white/70 text-sm">{email}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={fetchData}
                className="text-white hover:bg-white/10"
                data-testid="refresh-btn"
              >
                <RefreshCw className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                onClick={handleLogout}
                className="text-white hover:bg-white/10"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card rounded-xl p-4 border border-border/50">
            <p className="text-muted-foreground text-sm">Total Orders</p>
            <p className="text-2xl font-bold text-foreground">{orders.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border/50">
            <p className="text-muted-foreground text-sm">Pending</p>
            <p className="text-2xl font-bold text-amber-600">
              {orders.filter((o) => o.status === "Pending").length}
            </p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border/50">
            <p className="text-muted-foreground text-sm">Delivered</p>
            <p className="text-2xl font-bold text-green-600">
              {orders.filter((o) => o.status === "Delivered").length}
            </p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border/50">
            <p className="text-muted-foreground text-sm">Menu Items</p>
            <p className="text-2xl font-bold text-foreground">{menuItems.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === "orders" ? "default" : "outline"}
            onClick={() => setActiveTab("orders")}
            className="rounded-full"
            data-testid="orders-tab"
          >
            <Package className="w-4 h-4 mr-2" />
            Orders
          </Button>
          <Button
            variant={activeTab === "menu" ? "default" : "outline"}
            onClick={() => setActiveTab("menu")}
            className="rounded-full"
            data-testid="menu-tab"
          >
            <Utensils className="w-4 h-4 mr-2" />
            Menu
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder={activeTab === "orders" ? "Search orders..." : "Search menu items..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card"
            data-testid="admin-search-input"
          />
        </div>

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-xl">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No orders found</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <motion.div
                  key={order.orderId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-xl p-4 border border-border/50 shadow-sm"
                  data-testid={`order-card-${order.orderId}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="font-bold text-primary">{order.orderId}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Customer</p>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-sm text-muted-foreground">{order.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Address</p>
                      <p className="text-sm">{order.address}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Payment</p>
                      <p className="text-sm capitalize">{order.paymentMethod}</p>
                    </div>
                  </div>

                  <div className="border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground mb-2">Items</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {order.items.map((item, idx) => (
                        <span key={idx} className="bg-muted px-2 py-1 rounded text-sm">
                          {item.name} x{item.quantity}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-lg">Total: ₹{order.totalAmount}</p>
                      <Select
                        value={order.status}
                        onValueChange={(value) => updateOrderStatus(order.orderId, value)}
                      >
                        <SelectTrigger className="w-48" data-testid={`status-select-${order.orderId}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === "menu" && (
          <div>
            {/* Add Menu Button */}
            <div className="mb-6">
              <Button
                onClick={() => setShowAddMenu(true)}
                className="rounded-full"
                data-testid="add-menu-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Menu Item
              </Button>
            </div>

            {/* Add/Edit Menu Modal */}
            <AnimatePresence>
              {(showAddMenu || editingItem) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                  onClick={() => {
                    setShowAddMenu(false);
                    setEditingItem(null);
                  }}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-card rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold">
                        {editingItem ? "Edit Menu Item" : "Add Menu Item"}
                      </h3>
                      <button
                        onClick={() => {
                          setShowAddMenu(false);
                          setEditingItem(null);
                        }}
                        className="p-2 hover:bg-muted rounded-full"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label>Name</Label>
                        <Input
                          value={editingItem?.name || newItem.name}
                          onChange={(e) =>
                            editingItem
                              ? setEditingItem({ ...editingItem, name: e.target.value })
                              : setNewItem({ ...newItem, name: e.target.value })
                          }
                          placeholder="Item name"
                          data-testid="menu-item-name-input"
                        />
                      </div>
                      <div>
                        <Label>Description</Label>
                        <Input
                          value={editingItem?.description || newItem.description}
                          onChange={(e) =>
                            editingItem
                              ? setEditingItem({ ...editingItem, description: e.target.value })
                              : setNewItem({ ...newItem, description: e.target.value })
                          }
                          placeholder="Description"
                        />
                      </div>
                      <div>
                        <Label>Price (₹)</Label>
                        <Input
                          type="number"
                          value={editingItem?.price || newItem.price}
                          onChange={(e) =>
                            editingItem
                              ? setEditingItem({ ...editingItem, price: e.target.value })
                              : setNewItem({ ...newItem, price: e.target.value })
                          }
                          placeholder="Price"
                        />
                      </div>
                      <div>
                        <Label>Category</Label>
                        <Select
                          value={editingItem?.category || newItem.category}
                          onValueChange={(value) =>
                            editingItem
                              ? setEditingItem({ ...editingItem, category: value })
                              : setNewItem({ ...newItem, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categoryOptions.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Image URL</Label>
                        <Input
                          value={editingItem?.imageUrl || newItem.imageUrl}
                          onChange={(e) =>
                            editingItem
                              ? setEditingItem({ ...editingItem, imageUrl: e.target.value })
                              : setNewItem({ ...newItem, imageUrl: e.target.value })
                          }
                          placeholder="https://..."
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editingItem?.isVeg ?? newItem.isVeg}
                            onChange={(e) =>
                              editingItem
                                ? setEditingItem({ ...editingItem, isVeg: e.target.checked })
                                : setNewItem({ ...newItem, isVeg: e.target.checked })
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-sm">Vegetarian</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editingItem?.available ?? newItem.available}
                            onChange={(e) =>
                              editingItem
                                ? setEditingItem({ ...editingItem, available: e.target.checked })
                                : setNewItem({ ...newItem, available: e.target.checked })
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-sm">Available</span>
                        </label>
                      </div>
                      <Button
                        onClick={editingItem ? handleUpdateMenuItem : handleAddMenuItem}
                        className="w-full"
                        data-testid="save-menu-item-btn"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {editingItem ? "Update Item" : "Add Item"}
                      </Button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-card rounded-xl overflow-hidden border border-border/50"
                  data-testid={`menu-card-${item.id}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">{item.category}</p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          item.isVeg ? "border-green-600" : "border-red-600"
                        }`}
                      >
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${
                            item.isVeg ? "bg-green-600" : "bg-red-600"
                          }`}
                        />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary">₹{item.price}</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingItem(item)}
                          data-testid={`edit-menu-${item.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => handleDeleteMenuItem(item.id)}
                          data-testid={`delete-menu-${item.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
