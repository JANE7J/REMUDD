"""
cross_browser_scorer.py
Orchestrates the scoring of up to 3 manifests concurrently and generates a single report.
"""
from risk_scorer import analyze_manifest
from browser_normalizer import normalize_permissions, find_browser_exclusive_permissions, get_riskiest_browser

def score_cross_browser(manifests):
    """
    Expects a dict: {"chrome": dict, "firefox": dict, "edge": dict}
    Returns the unified cross-browser analysis report.
    """
    results = {}
    normalized_perms = {}
    scores_only = {}
    
    for browser in ["chrome", "firefox", "edge"]:
        man_data = manifests.get(browser)
        if man_data:
            # Score it individually using our existing engine
            report = analyze_manifest(man_data)
            results[browser] = report
            scores_only[browser] = report['score']
            normalized_perms[browser] = normalize_permissions(man_data, browser)
        else:
            results[browser] = None
            scores_only[browser] = 0
            normalized_perms[browser] = set()
            
    # Find exclusives
    exclusives = find_browser_exclusive_permissions(
        normalized_perms['chrome'], 
        normalized_perms['firefox'], 
        normalized_perms['edge']
    )
    
    # Find riskiest
    riskiest = get_riskiest_browser(scores_only)
    
    summary = f"The riskiest browser profile is {riskiest.capitalize()} due to its specific permission footprint."
    
    return {
        "browser_reports": results,
        "exclusive_permissions": exclusives,
        "riskiest_browser": riskiest.capitalize(),
        "summary": summary
    }
