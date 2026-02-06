from app.models import RiskLevel

def calculate_risk(justification: str) -> RiskLevel:
    """
    Analyzes the justification text for emotional or high-risk keywords.
    Returns a RiskLevel Enum.
    """
    text = justification.lower()

    high_risk_keywords = [
        "moon", "yolo", "all in", "panic", "guaranteed", 
        "scam", "rug", "100x", "gem", "alpha"
    ]

    medium_risk_keywords = [
        "hope", "feel", "maybe", "rumor", "hear", 
        "thinking", "probably", "trust me"
    ]
    
    if any(word in text for word in high_risk_keywords):
        return RiskLevel.HIGH
    
    if any(word in text for word in medium_risk_keywords):
        return RiskLevel.MEDIUM

    return RiskLevel.LOW