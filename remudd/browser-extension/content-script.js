console.log("REMUDD LOADED:", window.location.href);

async function runAnalysis() {
  console.log("REMUDD: Starting analysis...");
  const currentUrl = window.location.href;
  let extId = null;

  if (currentUrl.includes('chromewebstore.google.com/detail')) {
    const parts = currentUrl.split('/');
    extId = parts[parts.length - 1].split('?')[0]; 
    console.log("REMUDD: Detected Chrome Web Store ID:", extId);
  } else if (currentUrl.includes('addons.mozilla.org/en-US/firefox/addon/')) {
    const parts = currentUrl.split('addon/');
    extId = parts[1].split('/')[0];
    console.log("REMUDD: Detected Firefox Addon ID:", extId);
  }

  if (!extId) {
    console.log("REMUDD: Ext ID could not be extracted.");
    return;
  }

  const pageText = document.body.innerText.toLowerCase();
  const possiblePerms = ["storage", "activeTab", "webRequest", "cookies", "tabs", "history", "downloads", "management", "notifications", "bookmarks"];
  
  const foundPerms = possiblePerms.filter(p => pageText.includes(p.toLowerCase()));
  console.log("REMUDD: Found possible permissions on page:", foundPerms);
  
  const simulatedManifest = {
    manifest_version: 3,
    name: "Ext-Store-" + extId.substring(0, 5),
    version: "1.0",
    permissions: foundPerms,
    host_permissions: pageText.includes("http") ? ["<all_urls>"] : []
  };

  try {
    console.log("REMUDD: Sending manifest to local Flask engine...");
    const response = await fetch('http://127.0.0.1:5000/analyze-json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(simulatedManifest)
    });
    
    if (response.ok) {
      const report = await response.json();
      console.log("REMUDD: Received report from backend:", report);
      injectBadge(report);
    } else {
      console.error("REMUDD: Server returned status:", response.status);
    }
  } catch (e) {
    console.error('REMUDD: Failed to connect to local API engine.', e);
  }
}

function injectBadge(report) {
  if (document.getElementById('remudd-badge')) {
    console.log("REMUDD: Badge already exists.");
    return;
  }
  
  console.log("REMUDD: Injecting badge into DOM...");

  const badge = document.createElement('div');
  badge.id = 'remudd-badge';
  
  let color = '#10B981'; // safe
  if (report.category === 'Moderate') color = '#FBBF24';
  if (report.category === 'High Risk') color = '#F97316';
  if (report.category === 'Critical') color = '#EF4444';

  badge.style.position = 'fixed';
  badge.style.top = '100px';
  badge.style.right = '20px';
  badge.style.zIndex = '2147483647';
  badge.style.backgroundColor = '#ffffff';
  badge.style.border = `4px solid ${color}`;
  badge.style.borderRadius = '16px';
  badge.style.padding = '18px';
  badge.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
  badge.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  badge.style.minWidth = '280px';
  badge.style.pointerEvents = 'none';

  badge.innerHTML = `
    <div style="display: flex; align-items: center; margin-bottom: 8px;">
      <div style="background-color: ${color}; color: white; border-radius: 6px; padding: 6px 10px; font-weight: bold; font-size: 14px; margin-right: 10px; text-transform: uppercase;">
        ${report.category}
      </div>
      <div style="font-weight: 800; color: #111; font-size: 14px;">REMUDD Store Analyzer</div>
    </div>
    <div style="font-size: 13px; color: #444; margin-top: 8px;">
      <strong>Risk Score:</strong> ${report.score}/100
    </div>
    <div style="font-size: 12px; color: #666; margin-top: 4px; max-height: 150px; overflow-y: auto;">
      ${report.flagged_permissions.length > 0 
        ? "<strong>Permissions Tracked:</strong> " + report.flagged_permissions.join(', ') 
        : "No high-risk behaviors exposed structurally."}
    </div>
  `;

  document.body.appendChild(badge);
  console.log("REMUDD: Badge injected successfully.");
}

// Attach multiple entrypoints for modern SPAs to guarantee trigger
window.addEventListener('load', () => setTimeout(runAnalysis, 1500));
setTimeout(runAnalysis, 3500);
