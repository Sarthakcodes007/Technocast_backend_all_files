import requests
from typing import Dict, Any

def get_github_stats(query: str) -> Dict[str, Any]:
    """
    Search GitHub for repositories related to the query to infer ecosystem activity.
    """
    url = "https://api.github.com/search/repositories"
    params = {
        "q": query,
        "sort": "stars",
        "order": "desc",
        "per_page": 5
    }
    
    try:
        r = requests.get(url, params=params, timeout=10)
        if r.status_code == 200:
            data = r.json()
            total_count = data.get("total_count", 0)
            items = data.get("items", [])
            
            recent_activity = 0
            if items:
                # Basic heuristic: check pushed_at of top repos
                pass 
                
            return {
                "total_repos": total_count,
                "top_repos": [{"name": i["full_name"], "stars": i["stargazers_count"], "url": i["html_url"]} for i in items]
            }
    except Exception as e:
        print(f"GitHub API Error: {e}")
        
    return {"total_repos": 0, "top_repos": []}
