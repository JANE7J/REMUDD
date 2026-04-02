"""
risk_scorer.py
This module parses the manifest.json file of a browser extension,
extracts the requested permissions, and calculates a risk score.
"""

# Risk configurations based on Phase 1 requirements
CRITICAL_PERMISSIONS = {'webrequest', 'cookies', 'tabs', 'history', 'declarativenetrequest'}
HIGH_PERMISSIONS = {'storage', 'activetab', 'downloads', 'management', 'browsingdata'}
MEDIUM_PERMISSIONS = {'notifications', 'contextmenus', 'clipboardread', 'bookmarks'}
LOW_PERMISSIONS = {'idle', 'alarms', 'i18n', 'themes'}

WEIGHTS = {
    'critical': 10,
    'high': 7,
    'medium': 4,
    'low': 1
}

EXPLANATIONS = {
    'webrequest': "This extension can intercept, read, and modify all your internet traffic, including active requests.",
    'cookies': "This extension can access and modify your browser cookies, potentially exposing login sessions.",
    'tabs': "This extension can see all your open tabs, their URLs, and potentially inject code into them.",
    'history': "This extension can read your entire browsing history.",
    'declarativenetrequest': "This extension can block or modify network requests, often used by ad blockers but can be abused.",
    'storage': "This extension can store data locally on your device.",
    'activetab': "This extension can access the content of the currently active tab when you interact with it.",
    'downloads': "This extension can monitor and manage your downloaded files.",
    'management': "This extension can manage your other installed extensions.",
    'browsingdata': "This extension can clear your browser data (cache, cookies, history).",
    'notifications': "This extension can display desktop notifications.",
    'contextmenus': "This extension can add custom items to your right-click context menu.",
    'clipboardread': "This extension can read copied text from your clipboard.",
    'bookmarks': "This extension can read and modify your browser bookmarks.",
    'idle': "This extension can detect when your computer is idle.",
    'alarms': "This extension can schedule tasks to run periodically in the background.",
    'i18n': "This extension can access internationalization features.",
    'themes': "This extension can modify your browser's theme."
}

def analyze_manifest(manifest_data):
    """
    Analyzes the manifest dictionary and returns a comprehensive risk report.
    """
    # Extract permissions and host permissions, defaulting to empty list if missing
    permissions_list = manifest_data.get('permissions', [])
    host_permissions = manifest_data.get('host_permissions', [])
    
    # Use a set to handle duplicates
    all_perms = set(permissions_list)
    
    total_score = 0
    flagged = []
    explanations = {}
    
    for p in all_perms:
        p_lower = str(p).lower()
        if p_lower in CRITICAL_PERMISSIONS:
            total_score += WEIGHTS['critical']
            flagged.append(p)
            explanations[p] = EXPLANATIONS.get(p_lower, "Critical permission granting extensive access.")
        elif p_lower in HIGH_PERMISSIONS:
            total_score += WEIGHTS['high']
            flagged.append(p)
            explanations[p] = EXPLANATIONS.get(p_lower, "High risk permission with significant access.")
        elif p_lower in MEDIUM_PERMISSIONS:
            total_score += WEIGHTS['medium']
            flagged.append(p)
            explanations[p] = EXPLANATIONS.get(p_lower, "Medium risk permission.")
        elif p_lower in LOW_PERMISSIONS:
            total_score += WEIGHTS['low']
            flagged.append(p)
            explanations[p] = EXPLANATIONS.get(p_lower, "Low risk standard permission.")
        else:
            # Check host permissions specifically if they are URLs (often in host_permissions but can be in permissions)
            if "://" in p or p == "<all_urls>":
                total_score += WEIGHTS['high']
                flagged.append(p)
                explanations[p] = f"Host access: This extension can read and modify data on {p}."

    # process host_permissions explicitly as high risk
    for hp in host_permissions:
        hp_lower = hp.lower()
        if hp not in flagged:
            total_score += WEIGHTS['high']
            flagged.append(hp)
            if hp == "<all_urls>":
                explanations[hp] = "Host access: This extension can read and modify data on ALL websites."
            else:
                explanations[hp] = f"Host access: This extension can read and modify data on {hp}."
            
    # Normalize score to 0-100 limit
    normalized_score = min(total_score, 100)
    
    # Classify risk
    if normalized_score <= 25:
        category = "Safe"
    elif normalized_score <= 50:
        category = "Moderate"
    elif normalized_score <= 75:
        category = "High Risk"
    else:
        category = "Critical"
        
    return {
        "score": normalized_score,
        "category": category,
        "flagged_permissions": flagged,
        "explanations": explanations
    }
