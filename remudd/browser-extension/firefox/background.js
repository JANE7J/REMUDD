const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

function buildManifestFromInfo(extInfo) {
  return {
    manifest_version: 3,
    name: extInfo.name || "Unknown",
    version: extInfo.version || "1.0",
    permissions: extInfo.permissions || [],
    host_permissions: extInfo.hostPermissions || []
  };
}

async function analyzeExtension(ext) {
  try {
    const manifest = buildManifestFromInfo(ext);
    const response = await fetch('http://127.0.0.1:5000/analyze-json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(manifest)
    });
    
    if (response.ok) {
      const report = await response.json();
      await new Promise(r => browserAPI.storage.local.set({ [ext.id]: report }, r));
      return report;
    }
  } catch (err) {
    console.error("REMUDD: Failed to analyze", ext.name, err);
  }
  return null;
}

async function checkDrift(oldManifest, newManifest) {
  try {
    const formData = new FormData();
    formData.append('file_before', new Blob([JSON.stringify(oldManifest)], { type: 'application/json' }), 'before.json');
    formData.append('file_after', new Blob([JSON.stringify(newManifest)], { type: 'application/json' }), 'after.json');
    
    const response = await fetch('http://127.0.0.1:5000/compare', {
      method: 'POST',
      body: formData
    });
    if (response.ok) return await response.json();
  } catch (err) {
    console.error("REMUDD: Drift check failed", err);
  }
  return null;
}

function showNotification(title, message) {
  browserAPI.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon48.png', 
    title: title,
    message: message,
    priority: 2
  });
}

function getStoredManifest(extId) {
  return new Promise(resolve => {
    browserAPI.storage.local.get([`${extId}_manifest`], (res) => {
      resolve(res[`${extId}_manifest`] || null);
    });
  });
}

function storeManifest(extId, manifest) {
  return new Promise(resolve => {
    browserAPI.storage.local.set({ [`${extId}_manifest`]: manifest }, resolve);
  });
}

browserAPI.runtime.onStartup.addListener(async () => {
  const extensions = await new Promise(res => browserAPI.management.getAll(res));
  for (const ext of extensions) {
    if (ext.type !== "extension" && ext.type !== "theme") continue; 
    await analyzeExtension(ext);
    await storeManifest(ext.id, buildManifestFromInfo(ext));
  }
});

browserAPI.management.onInstalled.addListener(async (ext) => {
  if (ext.type !== "extension") return;
  
  const oldManifest = await getStoredManifest(ext.id);
  const newManifest = buildManifestFromInfo(ext);
  
  if (oldManifest) {
    const drift = await checkDrift(oldManifest, newManifest);
    if (drift && (drift.drift_severity === 'High' || drift.drift_severity === 'Critical')) {
      showNotification(
        "Warning: " + ext.name + " Updated", 
        "Detected dangerous capabilities gained: " + drift.summary
      );
    }
  }
  await storeManifest(ext.id, newManifest);
  const report = await analyzeExtension(ext);
  
  if (report && (report.category === "High Risk" || report.category === "Critical")) {
    showNotification(
      "High Risk Extension Installed", 
      ext.name + " requests sensitive capabilities. Score: " + report.category
    );
  }
});

browserAPI.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scanAll") {
    browserAPI.management.getAll((extensions) => {
      const valid = extensions.filter(e => e.type === "extension");
      Promise.all(valid.map(ext => analyzeExtension(ext)))
        .then(() => sendResponse({ success: true }));
    });
    return true; 
  }
});

async function analyzeStorePlugin(extId) {
  const simulatedManifest = {
    manifest_version: 3,
    name: "Ext-CWS-" + extId.substring(0, 5),
    version: "1.0",
    permissions: ["storage", "activeTab", "webRequest", "cookies", "tabs", "history", "downloads", "management"], 
    host_permissions: ["<all_urls>"]
  };

  try {
    const response = await fetch('http://127.0.0.1:5000/analyze-json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(simulatedManifest)
    });
    if (response.ok) return await response.json();
  } catch (err) {
    console.error("REMUDD: Failed Store ping", err);
  }
  return null;
}

browserAPI.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    let extId = null;
    if (tab.url.includes('chromewebstore.google.com/detail')) {
      const parts = tab.url.split('/');
      extId = parts[parts.length - 1].split('?')[0]; 
    } else if (tab.url.includes('addons.mozilla.org/') && tab.url.includes('/addon/')) {
      const parts = tab.url.split('addon/');
      extId = parts[1].split('/')[0];
    }

    if (extId && extId.length > 5) {
      const report = await analyzeStorePlugin(extId);
      if (report) {
         await new Promise(r => browserAPI.storage.local.set({ [`cws_scanned_${tabId}`]: report }, r));
         
         let color = '#10B981'; 
         if (report.category === 'Moderate') color = '#FBBF24';
         if (report.category === 'High Risk') color = '#F97316';
         if (report.category === 'Critical') color = '#EF4444';
         
         const bAPI = typeof browser !== 'undefined' ? browser : chrome;
         bAPI.action = bAPI.action || bAPI.browserAction;
         
         if (bAPI.action) {
           bAPI.action.setBadgeText({ text: 'RISK', tabId: tabId });
           bAPI.action.setBadgeBackgroundColor({ color: color, tabId: tabId });
         }
      }
    } else {
        const bAPI = typeof browser !== 'undefined' ? browser : chrome;
        bAPI.action = bAPI.action || bAPI.browserAction;
        if (bAPI.action) bAPI.action.setBadgeText({ text: '', tabId: tabId });
    }
  }
});
