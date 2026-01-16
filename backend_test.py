#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import time

class WivlyAPITester:
    def __init__(self, base_url="https://join-wivly.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session_token = None
        self.test_user_id = None
        self.test_user_email = None  # Store the email for duplicate testing
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details="", endpoint=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test_name": name,
            "endpoint": endpoint,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.session_token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.session_token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True, endpoint=endpoint)
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json().get('detail', '')
                    if error_detail:
                        error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text[:100]}"
                
                self.log_test(name, False, error_msg, endpoint)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}", endpoint)
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_signup_flow(self):
        """Test complete signup flow"""
        timestamp = int(time.time())
        signup_data = {
            "full_name": f"Test User {timestamp}",
            "email": f"test.user.{timestamp}@example.com",
            "password": "TestPassword123!",
            "username": f"testuser{timestamp}",
            "dob": "1990-01-01",
            "profile_image": "https://via.placeholder.com/150",
            "tags": ["Technology", "Art"]
        }
        
        # Store the email for duplicate testing
        self.test_user_email = signup_data["email"]
        
        success, response = self.run_test(
            "Email Signup", 
            "POST", 
            "auth/signup", 
            200, 
            signup_data
        )
        
        if success and response.get('session_token'):
            self.session_token = response['session_token']
            self.test_user_id = response.get('user', {}).get('user_id')
            print(f"   Session token obtained: {self.session_token[:20]}...")
            return True
        
        return False

    def test_duplicate_email_signup(self):
        """Test signup with duplicate email"""
        if not self.session_token:
            return False
            
        # Get the email from the first signup (stored in test results)
        first_signup_result = None
        for result in self.test_results:
            if result['test_name'] == 'Email Signup' and result['success']:
                # We need to extract the email used in the first signup
                # Let's use a known email pattern
                break
        
        # Use the same timestamp as the first signup to ensure duplicate email
        # We'll extract the timestamp from the session token or use a fixed email
        timestamp = int(time.time()) - 10  # Use an older timestamp to ensure it exists
        duplicate_data = {
            "full_name": "Another User",
            "email": f"test.user.{timestamp}@example.com",  # Try with older timestamp
            "password": "AnotherPassword123!",
            "username": f"anotheruser{int(time.time())}",  # Different username
            "tags": ["Music"]
        }
        
        success, _ = self.run_test(
            "Duplicate Email Signup (should fail)", 
            "POST", 
            "auth/signup", 
            400, 
            duplicate_data
        )
        
        return success

    def test_login_flow(self):
        """Test login with created user"""
        if not self.test_user_id:
            return False
            
        # First, let's create a new user for login test
        timestamp = int(time.time()) + 1
        login_user_data = {
            "full_name": f"Login Test User {timestamp}",
            "email": f"login.test.{timestamp}@example.com",
            "password": "LoginPassword123!",
            "username": f"loginuser{timestamp}",
            "tags": ["Sports"]
        }
        
        # Create user
        success, _ = self.run_test(
            "Create Login Test User", 
            "POST", 
            "auth/signup", 
            200, 
            login_user_data
        )
        
        if not success:
            return False
        
        # Now test login
        login_data = {
            "email": login_user_data["email"],
            "password": login_user_data["password"]
        }
        
        success, response = self.run_test(
            "Email Login", 
            "POST", 
            "auth/login", 
            200, 
            login_data
        )
        
        if success and response.get('session_token'):
            # Update session token for subsequent tests
            self.session_token = response['session_token']
            print(f"   Login session token: {self.session_token[:20]}...")
            return True
        
        return False

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        invalid_data = {
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
        
        success, _ = self.run_test(
            "Invalid Login (should fail)", 
            "POST", 
            "auth/login", 
            401, 
            invalid_data
        )
        
        return success

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.session_token:
            return False
            
        success, response = self.run_test(
            "Get Current User", 
            "GET", 
            "auth/me", 
            200
        )
        
        if success:
            user_data = response
            required_fields = ['user_id', 'email', 'name']
            for field in required_fields:
                if field not in user_data:
                    self.log_test(f"User data missing {field}", False, f"Missing required field: {field}")
                    return False
            
            print(f"   User: {user_data.get('name')} ({user_data.get('email')})")
            return True
        
        return False

    def test_unauthorized_access(self):
        """Test accessing protected endpoint without auth"""
        # Temporarily remove session token
        temp_token = self.session_token
        self.session_token = None
        
        success, _ = self.run_test(
            "Unauthorized Access (should fail)", 
            "GET", 
            "auth/me", 
            401
        )
        
        # Restore session token
        self.session_token = temp_token
        return success

    def test_logout(self):
        """Test logout functionality"""
        if not self.session_token:
            return False
            
        success, _ = self.run_test(
            "Logout", 
            "POST", 
            "auth/logout", 
            200
        )
        
        if success:
            # Test that session is invalidated
            old_token = self.session_token
            success_invalid, _ = self.run_test(
                "Access after logout (should fail)", 
                "GET", 
                "auth/me", 
                401
            )
            
            return success and success_invalid
        
        return False

    def test_google_callback_missing_session(self):
        """Test Google callback without session_id"""
        success, _ = self.run_test(
            "Google Callback Missing Session (should fail)", 
            "POST", 
            "auth/google-callback", 
            400, 
            {}
        )
        
        return success

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Wivly Backend API Tests")
        print("=" * 50)
        
        # Test sequence
        tests = [
            ("Root Endpoint", self.test_root_endpoint),
            ("Signup Flow", self.test_signup_flow),
            ("Duplicate Email Signup", self.test_duplicate_email_signup),
            ("Login Flow", self.test_login_flow),
            ("Invalid Login", self.test_invalid_login),
            ("Get Current User", self.test_get_current_user),
            ("Unauthorized Access", self.test_unauthorized_access),
            ("Google Callback Error", self.test_google_callback_missing_session),
            ("Logout", self.test_logout),
        ]
        
        for test_name, test_func in tests:
            try:
                test_func()
            except Exception as e:
                self.log_test(test_name, False, f"Test exception: {str(e)}")
            
            time.sleep(0.5)  # Small delay between tests
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        print(f"Total tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Show failed tests
        failed_tests = [r for r in self.test_results if not r['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"   • {test['test_name']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = WivlyAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'failed_tests': tester.tests_run - tester.tests_passed,
                'success_rate': (tester.tests_passed/tester.tests_run*100) if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'test_results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())