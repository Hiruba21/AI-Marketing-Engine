#!/usr/bin/env python3
"""
Marketing Engine - Health Check Script
Verifies that both backend and frontend are running correctly
"""

import requests
import json
from typing import Dict, Any
import sys

class HealthChecker:
    def __init__(self):
        self.results: Dict[str, Any] = {}
        self.backend_url = "http://localhost:8000"
        self.frontend_url = "http://localhost:5173"
        
    def check_backend(self) -> bool:
        """Check if backend API is responding"""
        try:
            response = requests.get(f"{self.backend_url}/health", timeout=5)
            if response.status_code == 200:
                self.results['backend'] = {
                    'status': '✅ ONLINE',
                    'url': self.backend_url,
                    'health': response.json()
                }
                return True
            else:
                self.results['backend'] = {
                    'status': '❌ OFFLINE',
                    'error': f'Status code: {response.status_code}'
                }
                return False
        except Exception as e:
            self.results['backend'] = {
                'status': '❌ OFFLINE',
                'error': str(e)
            }
            return False
    
    def check_api_docs(self) -> bool:
        """Check if API documentation is available"""
        try:
            response = requests.get(f"{self.backend_url}/docs", timeout=5)
            if response.status_code == 200:
                self.results['api_docs'] = {
                    'status': '✅ AVAILABLE',
                    'url': f"{self.backend_url}/docs"
                }
                return True
            else:
                self.results['api_docs'] = {
                    'status': '❌ UNAVAILABLE',
                    'error': f'Status code: {response.status_code}'
                }
                return False
        except Exception as e:
            self.results['api_docs'] = {
                'status': '❌ UNAVAILABLE',
                'error': str(e)
            }
            return False
    
    def check_frontend(self) -> bool:
        """Check if frontend is responding"""
        try:
            response = requests.get(self.frontend_url, timeout=5)
            if response.status_code == 200:
                self.results['frontend'] = {
                    'status': '✅ ONLINE',
                    'url': self.frontend_url
                }
                return True
            else:
                self.results['frontend'] = {
                    'status': '❌ OFFLINE',
                    'error': f'Status code: {response.status_code}'
                }
                return False
        except Exception as e:
            self.results['frontend'] = {
                'status': '❌ OFFLINE',
                'error': str(e)
            }
            return False
    
    def check_api_endpoints(self) -> bool:
        """Check if key API endpoints exist"""
        endpoints = [
            '/api/brand/',
            '/api/content/',
            '/api/ads/',
            '/api/sentiment/',
            '/api/calendar/',
            '/api/repurpose/'
        ]
        
        available = []
        unavailable = []
        
        for endpoint in endpoints:
            try:
                response = requests.options(f"{self.backend_url}{endpoint}", timeout=5)
                if response.status_code in [200, 405]:  # 405 is OK for OPTIONS on POST-only endpoints
                    available.append(endpoint)
                else:
                    unavailable.append(endpoint)
            except:
                unavailable.append(endpoint)
        
        self.results['api_endpoints'] = {
            'available': available,
            'unavailable': unavailable,
            'total': len(available),
            'status': f"✅ {len(available)}/{len(endpoints)}" if len(available) == len(endpoints) else f"⚠️ {len(available)}/{len(endpoints)}"
        }
        
        return len(unavailable) == 0
    
    def print_report(self):
        """Print health check report"""
        print("\n" + "="*70)
        print("🏥 MARKETING ENGINE - HEALTH CHECK REPORT")
        print("="*70 + "\n")
        
        # Backend
        if 'backend' in self.results:
            print("📊 Backend:")
            print(f"  Status: {self.results['backend']['status']}")
            print(f"  URL: {self.results['backend'].get('url', 'N/A')}")
            if 'error' in self.results['backend']:
                print(f"  Error: {self.results['backend']['error']}")
            print()
        
        # API Docs
        if 'api_docs' in self.results:
            print("📚 API Documentation:")
            print(f"  Status: {self.results['api_docs']['status']}")
            print(f"  URL: {self.results['api_docs'].get('url', 'N/A')}")
            print()
        
        # Frontend
        if 'frontend' in self.results:
            print("🎨 Frontend:")
            print(f"  Status: {self.results['frontend']['status']}")
            print(f"  URL: {self.results['frontend'].get('url', 'N/A')}")
            if 'error' in self.results['frontend']:
                print(f"  Error: {self.results['frontend']['error']}")
            print()
        
        # API Endpoints
        if 'api_endpoints' in self.results:
            print("🔌 API Endpoints:")
            print(f"  Status: {self.results['api_endpoints']['status']}")
            print(f"  Available: {self.results['api_endpoints']['total']}")
            if self.results['api_endpoints']['available']:
                for ep in self.results['api_endpoints']['available']:
                    print(f"    ✅ {ep}")
            if self.results['api_endpoints']['unavailable']:
                for ep in self.results['api_endpoints']['unavailable']:
                    print(f"    ❌ {ep}")
            print()
        
        print("="*70)
        print("\n💡 NEXT STEPS:\n")
        print("1. Ensure ANTHROPIC_API_KEY is set in backend/.env")
        print("2. Backend should be running: cd backend && python -m uvicorn main:app --reload")
        print("3. Frontend should be running: cd frontend && npm run dev")
        print("4. Visit http://localhost:5173 to start using the app")
        print("\n" + "="*70 + "\n")

def main():
    checker = HealthChecker()
    
    # Run all checks
    checker.check_backend()
    checker.check_api_docs()
    checker.check_frontend()
    checker.check_api_endpoints()
    
    # Print report
    checker.print_report()
    
    # Determine exit code
    backend_ok = checker.results.get('backend', {}).get('status', '').startswith('✅')
    frontend_ok = checker.results.get('frontend', {}).get('status', '').startswith('✅')
    
    if backend_ok and frontend_ok:
        print("✅ All systems operational!\n")
        return 0
    else:
        print("⚠️ Some systems are not responding. Check the report above.\n")
        return 1

if __name__ == "__main__":
    sys.exit(main())
