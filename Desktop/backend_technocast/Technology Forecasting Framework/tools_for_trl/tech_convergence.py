from typing import List, Dict, Any

class TechConvergenceDetector:
    """
    Detects merging of different technologies (Convergence).
    """
    
    def detect_convergence(self, domain_a_keywords: List[str], domain_b_keywords: List[str]) -> Dict[str, Any]:
        """
        Identifies overlapping or bridging terms between two domains.
        """
        set_a = set([k.lower() for k in domain_a_keywords])
        set_b = set([k.lower() for k in domain_b_keywords])
        
        intersection = set_a.intersection(set_b)
        convergence_score = len(intersection) / ((len(set_a) + len(set_b)) / 2) if (set_a or set_b) else 0
        
        return {
            "converging_topics": list(intersection),
            "convergence_score": round(convergence_score, 2),
            "status": "High Convergence" if convergence_score > 0.3 else "Low Convergence"
        }
