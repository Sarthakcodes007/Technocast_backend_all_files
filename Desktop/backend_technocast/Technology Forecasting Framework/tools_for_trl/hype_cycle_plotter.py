from typing import Dict, Any

class HypeCyclePlotter:
    """
    Determines the position of a technology on the Gartner Hype Cycle.
    Phases:
    1. Innovation Trigger
    2. Peak of Expectations
    3. Trough of Disillusionment
    4. Slope of Enlightenment
    5. Plateau of Productivity
    """
    
    def determine_phase(self, sentiment_score: float, media_volume: float, growth_rate: float) -> Dict[str, Any]:
        """
        Heuristic determination of Hype Cycle phase.
        sentiment_score: -1.0 to 1.0
        media_volume: Normalized 0.0 to 1.0 (relative to peak interest)
        growth_rate: Change in interest over recent period
        """
        phase = "Unknown"
        description = ""
        
        # Simple logic tree
        if growth_rate > 0.5 and media_volume < 0.5:
            phase = "Innovation Trigger"
            description = "Rapidly rising interest, technology breakthrough."
        elif media_volume > 0.8 and sentiment_score > 0.5:
            phase = "Peak of Expectations"
            description = "Maximum hype, unrealistic expectations."
        elif growth_rate < 0 and sentiment_score < 0:
            phase = "Trough of Disillusionment"
            description = "Interest waning, experiments fail, consolidation."
        elif growth_rate > 0 and 0 < sentiment_score < 0.5:
            phase = "Slope of Enlightenment"
            description = "Realistic understanding, 2nd/3rd gen products."
        elif abs(growth_rate) < 0.1 and sentiment_score > 0.5 and media_volume > 0.4:
            phase = "Plateau of Productivity"
            description = "Mainstream adoption."
        else:
            # Fallback based on just volume
            if media_volume < 0.2: phase = "Innovation Trigger"
            elif media_volume > 0.9: phase = "Peak of Expectations"
            else: phase = "Transitioning"
            
        return {
            "phase": phase,
            "description": description,
            "metrics": {
                "sentiment": sentiment_score,
                "volume": media_volume,
                "growth": growth_rate
            }
        }
