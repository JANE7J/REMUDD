"""
drift_detector.py
Analyzes the drift between two versions of a manifest.json.
Reuses the risk weights from risk_scorer.py.
"""
from risk_scorer import CRITICAL_PERMISSIONS, HIGH_PERMISSIONS, MEDIUM_PERMISSIONS, LOW_PERMISSIONS, WEIGHTS

def detect_drift(manifest_old, manifest_new):
    old_perms = set(manifest_old.get('permissions', []))
    new_perms = set(manifest_new.get('permissions', []))
    
    old_hosts = set(manifest_old.get('host_permissions', []))
    new_hosts = set(manifest_new.get('host_permissions', []))
    
    # Calculate differences
    added_perms = new_perms - old_perms
    removed_perms = old_perms - new_perms
    added_hosts = new_hosts - old_hosts
    removed_hosts = old_hosts - new_hosts
    
    drift_score = 0
    flags = []
    
    # 1. New permissions scoring
    for p in added_perms:
        p_lower = str(p).lower()
        if p_lower in CRITICAL_PERMISSIONS:
            drift_score += WEIGHTS['critical']
            flags.append({"type": "critical", "description": f"Critical permission added: {p}"})
        elif p_lower in HIGH_PERMISSIONS:
            drift_score += WEIGHTS['high']
            flags.append({"type": "high", "description": f"High risk permission added: {p}"})
        elif p_lower in MEDIUM_PERMISSIONS:
            drift_score += WEIGHTS['medium']
            flags.append({"type": "medium", "description": f"Medium risk permission added: {p}"})
        elif p_lower in LOW_PERMISSIONS:
            drift_score += WEIGHTS['low']
            flags.append({"type": "low", "description": f"Low risk permission added: {p}"})
        else:
            if "://" in p or p == "<all_urls>":
                drift_score += WEIGHTS['high']
                flags.append({"type": "high", "description": f"Host access added via permissions: {p}"})

    # 2. New host scoring
    for hp in added_hosts:
        drift_score += WEIGHTS['high']
        flags.append({"type": "high", "description": f"New host access granted: {hp}"})
        
    # Track removals (Good drift, no negative score, just flags for transparency)
    for rp in removed_perms:
        flags.append({"type": "safe", "description": f"Permission removed: {rp}"})
    for rh in removed_hosts:
        flags.append({"type": "safe", "description": f"Host access removed: {rh}"})

    # 3. Background Script check (new feature detection)
    old_bg = bool(manifest_old.get('background'))
    new_bg = bool(manifest_new.get('background'))
    if new_bg and not old_bg:
        drift_score += 5
        flags.append({"type": "critical", "description": "A background script/service worker was added, allowing persistent execution."})
        
    # 4. CSP Weakened check
    old_csp = manifest_old.get('content_security_policy', '')
    new_csp = manifest_new.get('content_security_policy', '')
    
    old_csp_str = str(old_csp).lower()
    new_csp_str = str(new_csp).lower()
    
    if 'unsafe-eval' in new_csp_str and 'unsafe-eval' not in old_csp_str:
        drift_score += 5
        flags.append({"type": "high", "description": "CSP weakened: 'unsafe-eval' added, allowing arbitrary code execution."})

    # Severity evaluation
    if drift_score <= 2:
        severity = "Low"
        summary = "Minimal or safe changes detected."
        recommendation = "Safe to update."
    elif drift_score <= 5:
        severity = "Medium"
        summary = "Moderate new capabilities were requested."
        recommendation = "Review new permissions, but generally acceptable."
    elif drift_score <= 9:
        severity = "High"
        summary = "Significant new access rights were added."
        recommendation = "Exercise caution. Confirm why the extension needs these new permissions."
    else:
        severity = "Critical"
        summary = "Drastic and potentially malicious expansion of access."
        recommendation = "Do not update until changes are fully justified by the developer."

    return {
        "drift_score": drift_score,
        "drift_severity": severity,
        "flags": flags,
        "summary": summary,
        "recommendation": recommendation
    }
