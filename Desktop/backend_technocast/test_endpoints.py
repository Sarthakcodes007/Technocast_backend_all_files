import requests
import time
import sys
import json

def test_endpoints():
    base_url = "http://localhost:8000"
    
    print("--- Testing Backend Endpoints ---", flush=True)
    
    # 1. Health Check with Retry
    max_retries = 10
    for i in range(max_retries):
        try:
            print(f"Checking Health (Attempt {i+1}/{max_retries})...", flush=True)
            resp = requests.get(f"{base_url}/", timeout=5)
            if resp.status_code == 200:
                print(f"Health Check: {resp.status_code} - {resp.json()}", flush=True)
                break
        except Exception as e:
            print(f"Health Check Failed: {e}", flush=True)
            if i == max_retries - 1:
                print("Max retries reached. Backend not reachable.", flush=True)
                return False
            time.sleep(2)

    # 2. Endpoints
    try:
        endpoints = [
            ("/financial/analyze", "POST"),
            ("/existing/discover", "POST"),
            ("/patent/search", "POST"),
            ("/market/analyze", "POST"),
            ("/research/analyze", "POST"),
            ("/certificate/analyze", "POST"),
    ("/procurement/analyze", "POST"),
    ("/timeline/analyze", "POST"),
]
        
        all_passed = True
        for ep, method in endpoints:
            print(f"Checking {ep}...", flush=True)
            if method == "POST":
                resp = requests.get(f"{base_url}{ep}", timeout=5) # Intentionally GET
                if resp.status_code == 405:
                    print(f"Endpoint {ep} exists (405 Method Not Allowed as expected for GET)", flush=True)
                else:
                    print(f"Endpoint {ep} returned {resp.status_code} (Expected 405)", flush=True)
                    all_passed = False
        
        if not all_passed:
            return False
            
    except Exception as e:
        print(f"Endpoint Test Failed: {e}", flush=True)
        return False
        
    return True

if __name__ == "__main__":
    if test_endpoints():
        sys.exit(0)
    else:
        sys.exit(1)
