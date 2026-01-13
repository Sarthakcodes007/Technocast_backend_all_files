from typing import List, Dict, Any

class TRLCalculator:
    """
    Calculates Technology Readiness Level (1-9) based on evidence.
    TRL Scale:
    1: Basic principles observed
    2: Technology concept formulated
    3: Experimental proof of concept
    4: Technology validated in lab
    5: Technology validated in relevant environment
    6: Technology demonstrated in relevant environment
    7: System prototype demonstration in operational environment
    8: System complete and qualified
    9: Actual system proven in operational environment
    """
    
    def __init__(self):
        self.keywords = {
            1: ["theoretical", "basic principles", "paper", "conjecture", "idea"],
            2: ["concept", "formulation", "design", "proposal"],
            3: ["proof of concept", "experiment", "lab test", "feasibility"],
            4: ["validation", "lab environment", "component test"],
            5: ["relevant environment", "validation", "simulated"],
            6: ["demonstration", "relevant environment", "prototype"],
            7: ["operational environment", "prototype demonstration", "field trial"],
            8: ["qualified", "certified", "test and evaluation", "complete system"],
            9: ["proven", "mission proven", "commercial", "deployed", "market"]
        }

    def assess_trl(self, evidence_texts: List[str]) -> Dict[str, Any]:
        """
        Assess TRL based on a list of text evidence (abstracts, snippets).
        Returns the estimated TRL and the rationale.
        """
        scores = {i: 0 for i in range(1, 10)}
        
        for text in evidence_texts:
            text_lower = text.lower()
            for level, words in self.keywords.items():
                for w in words:
                    if w in text_lower:
                        scores[level] += 1
                        
        # Determine TRL: Highest level with significant evidence, 
        # but usually TRL builds up. We might pick the highest level that has > 0 hits?
        # Or a weighted average? Let's go with the highest level that has distinct evidence.
        
        estimated_trl = 1
        for level in range(9, 0, -1):
            if scores[level] > 0:
                estimated_trl = level
                break
                
        return {
            "estimated_trl": estimated_trl,
            "evidence_scores": scores,
            "rationale": f"Found keywords for level {estimated_trl} in the provided texts."
        }
