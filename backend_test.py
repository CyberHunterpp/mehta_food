import requests
import json
import sys
from datetime import datetime

class MehtaFoodHubAPITester:
    def __init__(self, base_url="https://food-for-life-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.admin_email = "admin@mehtafoodhub.com"
        self.admin_password = "admin123"

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json().get('detail', 'No error detail')
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")

            return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login and get token"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": self.admin_email, "password": self.admin_password}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   🔑 Token acquired: {self.token[:20]}...")
            return True
        return False

    def test_auth_verify(self):
        """Test token verification"""
        return self.run_test("Token Verification", "GET", "auth/verify", 200)

    def test_get_menu(self):
        """Test get all menu items"""
        success, response = self.run_test("Get Menu", "GET", "menu", 200)
        if success:
            menu_count = len(response)
            print(f"   📋 Found {menu_count} menu items")
            if menu_count >= 30:  # Should have ~42 items based on seed data
                return True, response
            else:
                print(f"   ⚠️ Warning: Expected ~42 items, got {menu_count}")
        return success, response if success else []

    def test_menu_categories(self):
        """Test menu filtering by categories"""
        categories = ["Indian", "Chinese", "Pizza", "Momos", "Beverages"]
        all_passed = True
        
        for category in categories:
            success, response = self.run_test(
                f"Menu Filter - {category}",
                "GET",
                f"menu?category={category}",
                200
            )
            if success:
                item_count = len(response)
                print(f"   📋 {category}: {item_count} items")
                if item_count == 0:
                    print(f"   ⚠️ Warning: No items found for {category}")
            else:
                all_passed = False
        
        return all_passed

    def test_create_order(self):
        """Test order creation"""
        order_data = {
            "customerName": "Test Customer",
            "phone": "1234567890",
            "address": "123 Test Street, Test City, 12345",
            "items": [
                {
                    "itemId": "test-item-1",
                    "name": "Test Item",
                    "price": 250.0,
                    "quantity": 2
                },
                {
                    "itemId": "test-item-2", 
                    "name": "Test Item 2",
                    "price": 150.0,
                    "quantity": 1
                }
            ],
            "totalAmount": 650.0,
            "paymentMethod": "cash"
        }
        
        success, response = self.run_test(
            "Create Order",
            "POST",
            "orders",
            200,
            data=order_data
        )
        
        if success:
            order_id = response.get('orderId')
            print(f"   📦 Order created: {order_id}")
            return True, order_id
        return False, None

    def test_minimum_order_validation(self):
        """Test minimum order amount validation"""
        order_data = {
            "customerName": "Test Customer",
            "phone": "1234567890", 
            "address": "123 Test Street, Test City, 12345",
            "items": [
                {
                    "itemId": "test-item-1",
                    "name": "Small Item", 
                    "price": 50.0,
                    "quantity": 1
                }
            ],
            "totalAmount": 50.0,
            "paymentMethod": "cash"
        }
        
        success, response = self.run_test(
            "Minimum Order Validation",
            "POST", 
            "orders",
            400,  # Should fail with 400
            data=order_data
        )
        return success

    def test_get_orders(self):
        """Test get all orders (admin only)"""
        success, response = self.run_test("Get Orders", "GET", "orders", 200)
        if success:
            order_count = len(response)
            print(f"   📦 Found {order_count} orders")
        return success, response if success else []

    def test_get_order_by_id(self, order_id):
        """Test get specific order by ID"""
        if not order_id:
            print("❌ Skipping order lookup - no order ID available")
            return False
            
        return self.run_test(
            "Get Order by ID",
            "GET",
            f"orders/{order_id}",
            200
        )

    def test_update_order_status(self, order_id):
        """Test order status update"""
        if not order_id:
            print("❌ Skipping status update - no order ID available")
            return False
            
        return self.run_test(
            "Update Order Status",
            "PUT",
            f"orders/{order_id}",
            200,
            data={"status": "Confirmed"}
        )

    def test_menu_management(self):
        """Test menu CRUD operations"""
        # Create menu item
        new_item = {
            "name": "Test Dish",
            "description": "A test dish for API testing",
            "price": 199.0,
            "category": "Indian",
            "isVeg": True,
            "imageUrl": "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg",
            "available": True
        }
        
        success, response = self.run_test(
            "Create Menu Item",
            "POST",
            "menu",
            200,
            data=new_item
        )
        
        if not success:
            return False
            
        item_id = response.get('id')
        print(f"   📋 Menu item created: {item_id}")
        
        # Update menu item  
        update_success, _ = self.run_test(
            "Update Menu Item",
            "PUT",
            f"menu/{item_id}",
            200,
            data={"price": 249.0, "available": False}
        )
        
        # Delete menu item
        delete_success, _ = self.run_test(
            "Delete Menu Item", 
            "DELETE",
            f"menu/{item_id}",
            200
        )
        
        return success and update_success and delete_success

    def get_summary(self):
        """Get test summary"""
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        return {
            "tests_run": self.tests_run,
            "tests_passed": self.tests_passed,
            "success_rate": f"{success_rate:.1f}%",
            "status": "PASS" if self.tests_passed == self.tests_run else "FAIL"
        }

def main():
    print("🍽️ Starting Mehta Food Hub API Tests...")
    print("="*50)
    
    tester = MehtaFoodHubAPITester()
    
    # Test sequence
    tests = [
        ("API Root", tester.test_root_endpoint),
        ("Admin Login", tester.test_admin_login),
        ("Auth Verify", tester.test_auth_verify),
        ("Get Menu", tester.test_get_menu),
        ("Menu Categories", tester.test_menu_categories),
        ("Minimum Order", tester.test_minimum_order_validation),
    ]
    
    order_id = None
    
    # Run basic tests
    for test_name, test_func in tests:
        try:
            if test_name == "Get Menu":
                success, menu_data = test_func()
                if not success:
                    break
            else:
                success = test_func()
                if not success and test_name in ["Admin Login", "API Root"]:
                    print(f"❌ Critical test failed: {test_name} - stopping tests")
                    break
        except Exception as e:
            print(f"❌ Test {test_name} crashed: {str(e)}")
    
    # Test order flow if auth works
    if tester.token:
        print(f"\n🔍 Testing Order Flow...")
        success, order_id = tester.test_create_order()
        if success and order_id:
            tester.test_get_order_by_id(order_id)
            tester.test_update_order_status(order_id)
        
        print(f"\n🔍 Testing Menu Management...")
        tester.test_menu_management()
        tester.test_get_orders()
    
    # Print summary
    summary = tester.get_summary()
    print(f"\n" + "="*50)
    print(f"📊 TEST SUMMARY")
    print(f"Tests Run: {summary['tests_run']}")
    print(f"Tests Passed: {summary['tests_passed']}")  
    print(f"Success Rate: {summary['success_rate']}")
    print(f"Overall Status: {summary['status']}")
    print(f"="*50)
    
    return 0 if summary['status'] == 'PASS' else 1

if __name__ == "__main__":
    sys.exit(main())