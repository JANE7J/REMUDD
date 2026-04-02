const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

document.addEventListener('DOMContentLoaded', async () => {
  const listEl = document.getElementById('extension-list');
  const bannerEl = document.getElementById('critical-banner');
  const timeEl = document.getElementById('timestamp');
  const scanBtn = document.getElementById('scan-btn');
  
  const cwsContainer = document.getElementById('cws-container');
  const cwsResult = document.getElementById('cws-result');
  const analyzeTabBtn = document.getElementById('analyze-tab-btn');
  const cwsUrlText = document.getElementById('cws-url-text');
  
  let currentExtId = null;

  browserAPI.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    if (tabs.length === 0) return;
    const tabUrl = tabs[0].url;
    const tabId = tabs[0].id;
    
    if (tabUrl.includes('chromewebstore.google.com/detail') || (tabUrl.includes('addons.mozilla.org/') && tabUrl.includes('/addon/'))) {
      cwsContainer.classList.remove('hidden');
      cwsUrlText.innerText = "Target: " + tabUrl.substring(0, 45) + "...";
      
      if (tabUrl.includes('chromewebstore.google.com/detail')) {
        const parts = tabUrl.split('/');
        currentExtId = parts[parts.length - 1].split('?')[0]; 
      } else {
        const parts = tabUrl.split('addon/');
        currentExtId = parts[1].split('/')[0];
      }
      
      const cache = await new Promise(r => browserAPI.storage.local.get([`cws_scanned_${tabId}`], (res) => r(res[`cws_scanned_${tabId}`])));
      if (cache) {
        renderCWSResult(cache);
      }
    }
  });

  analyzeTabBtn.addEventListener('click', async () => {
    if (!currentExtId) return;
    analyzeTabBtn.innerText = "Analyzing Store...";
    analyzeTabBtn.disabled = true;

    const simulatedManifest = {
      manifest_version: 3,
      name: "Ext-Store-" + currentExtId.substring(0, 5),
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
      if (response.ok) {
        const report = await response.json();
        renderCWSResult(report);
      }
    } catch (e) {
      console.error(e);
      analyzeTabBtn.innerText = "Failed Ping";
    }
  });

  function renderCWSResult(report) {
    document.getElementById('cws-content').classList.add('hidden');
    cwsResult.classList.remove('hidden');
    
    let color = '#10B981'; 
    if (report.category === 'Moderate') color = '#f59e0b';
    if (report.category === 'High Risk') color = '#f97316';
    if (report.category === 'Critical') color = '#ef4444';

    cwsResult.innerHTML = `
      <div class="cws-risk-banner" style="background: ${color}">
        <span>${report.category}</span>
        <span>Score: ${report.score}/100</span>
      </div>
      <div class="cws-flags">
        <strong>Detected Flags:</strong> ${report.flagged_permissions.join(', ') || 'None'}
      </div>
    `;
  }

  const renderExtensions = async () => {
    browserAPI.management.getAll(async (extensions) => {
      const exts = extensions.filter(e => e.type === "extension");
      let html = '';
      let hasCritical = false;

      for (const ext of exts) {
        const cache = await new Promise(res => browserAPI.storage.local.get([ext.id], (data) => res(data[ext.id])));
        
        let badgeClass = 'safe';
        let category = 'Unknown';
        let score = '?';
        let details = '';

        if (cache) {
          score = cache.score;
          category = cache.category;
          if (category === 'Moderate') badgeClass = 'moderate';
          else if (category === 'High Risk') badgeClass = 'high';
          else if (category === 'Critical') { badgeClass = 'critical'; hasCritical = true; }
          details = Object.keys(cache.explanations || {}).join(', ');
        }

        html += `
          <div class="ext-item">
            <div class="ext-header">
              <div class="ext-name" title="${ext.name}">${ext.name}</div>
              <div class="badge ${badgeClass}">${category} (${score})</div>
            </div>
            ${details ? `<div class="ext-details"><strong>Flags:</strong> ${details}</div>` : ''}
          </div>
        `;
      }

      listEl.innerHTML = html || '<div class="loading">No extensions found.</div>';
      hasCritical ? bannerEl.classList.remove('hidden') : bannerEl.classList.add('hidden');
      const now = new Date();
      timeEl.innerText = `Updated: ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    });
  };

  scanBtn.addEventListener('click', () => {
    scanBtn.innerText = "Scanning...";
    scanBtn.disabled = true;
    browserAPI.runtime.sendMessage({ action: "scanAll" }, () => {
      scanBtn.innerText = "Scan Local Set";
      scanBtn.disabled = false;
      renderExtensions();
    });
  });

  renderExtensions();
});
