"""
browser_normalizer.py
Standardizes and compares permissions across browsers.
"""

def normalize_permissions(manifest_data, browser_name):
    """
    Given a manifest dict, extracts and normalizes permissions into a lowercase set.
    """
    if not manifest_data:
        return set()
    perms = manifest_data.get('permissions', [])
    hosts = manifest_data.get('host_permissions', [])
    
    # In MV2 (like Firefox often), host permissions were mixed in permissions.
    # We unify them for standard analysis
    all_perms = set(str(p).lower() for p in perms)
    all_hosts = set(str(h).lower() for h in hosts)
    return all_perms.union(all_hosts)

def find_browser_exclusive_permissions(chrome_perms, firefox_perms, edge_perms):
    """
    Returns a dictionary of permissions that exist ONLY in one browser.
    """
    exclusives = {
        "chrome": list(chrome_perms - firefox_perms - edge_perms),
        "firefox": list(firefox_perms - chrome_perms - edge_perms),
        "edge": list(edge_perms - chrome_perms - firefox_perms)
    }
    return exclusives

def get_riskiest_browser(browser_scores):
    """
    Analyzes the dictionary of {"browser": score} and returns the name of the riskiest.
    """
    if not browser_scores:
        return "None"
    
    highest_score = -1
    riskiest = "Unknown"
    
    for browser, score in browser_scores.items():
        if score > highest_score:
            highest_score = score
            riskiest = browser
            
    return riskiest
