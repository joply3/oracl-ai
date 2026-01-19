/* ===== ORACL KOL Backend Integration (v2) ===== */

class OraclKolBackend {
  constructor() {
    // Backend URL - can be configured in settings
    this.backendUrl = localStorage.getItem('ORACL_KOL_BACKEND_URL') || 'http://localhost:8899';
    this.isConnected = false;
    this.lastStatus = null;
    this.updateInterval = null;
    this.pollingInterval = 30000; // 30 seconds
  }

  // Test connection to backend
  async testConnection() {
    try {
      const response = await fetch(`${this.backendUrl}/`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000) // 5s timeout
      });
      const data = await response.json();
      this.isConnected = data.ok === true;
      return this.isConnected;
    } catch (error) {
      console.log('KOL Backend connection failed:', error.message);
      this.isConnected = false;
      return false;
    }
  }

  // Get KOL tracking status
  async getStatus() {
    try {
      const response = await fetch(`${this.backendUrl}/api/status`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      });
      const data = await response.json();
      this.lastStatus = data;
      return data;
    } catch (error) {
      console.log('Failed to get KOL status:', error.message);
      return null;
    }
  }

  // Get list of tracked KOLs
  async getKols() {
    try {
      const response = await fetch(`${this.backendUrl}/api/kols`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.log('Failed to get KOLs:', error.message);
      return null;
    }
  }

  // Get recent signals
  async getSignals() {
    try {
      const response = await fetch(`${this.backendUrl}/api/signals`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.log('Failed to get signals:', error.message);
      return null;
    }
  }

  // Trigger manual scan
  async triggerScan() {
    try {
      const response = await fetch(`${this.backendUrl}/api/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.log('Failed to trigger scan:', error.message);
      return null;
    }
  }

  // Update UI with backend data
  async updateUI() {
    const status = await this.getStatus();
    if (!status) {
      this.showDisconnected();
      return;
    }

    // Update KOL count badge
    const kolCount = document.getElementById('kolCount');
    if (kolCount) {
      kolCount.textContent = status.kol_count || 0;
    }

    // Update KOL tracking status in settings
    const kolStatusText = document.getElementById('kolStatusText');
    if (kolStatusText) {
      const statusText = this.isConnected ? 
        `Connected • ${status.kol_count} KOLs tracked • ${status.signals_today} signals today` : 
        'Disconnected';
      kolStatusText.textContent = statusText;
    }

    // Update main status badge if exists
    const mainKolBadge = document.querySelector('#sec-scanner .badge[data-kol-status]');
    if (mainKolBadge) {
      mainKolBadge.textContent = this.isConnected ? 
        `TRACKING ${status.kol_count} KOLs` : 
        'OFFLINE';
      mainKolBadge.style.color = this.isConnected ? 'var(--good)' : 'var(--muted)';
    }
  }

  // Show disconnected state
  showDisconnected() {
    const kolCount = document.getElementById('kolCount');
    if (kolCount) kolCount.textContent = '—';

    const kolStatusText = document.getElementById('kolStatusText');
    if (kolStatusText) {
      kolStatusText.textContent = 'Disconnected (Configure backend URL in settings)';
    }
  }

  // Start polling backend
  startPolling() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    
    // Initial update
    this.testConnection().then(() => {
      this.updateUI();
    });

    // Poll every 30 seconds
    this.updateInterval = setInterval(async () => {
      await this.testConnection();
      await this.updateUI();
    }, this.pollingInterval);
  }

  // Stop polling
  stopPolling() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Update backend URL
  setBackendUrl(url) {
    this.backendUrl = url;
    localStorage.setItem('ORACL_KOL_BACKEND_URL', url);
    this.isConnected = false;
    // Restart polling with new URL
    this.startPolling();
  }
}

// Initialize backend integration
const oraclKolBackend = new OraclKolBackend();

// Auto-start polling when page loads
document.addEventListener('DOMContentLoaded', () => {
  // Add backend URL input to settings if not exists
  const kolTab = document.getElementById('stab-kol');
  if (kolTab) {
    // Add backend URL configuration
    const backendUrlSection = document.createElement('div');
    backendUrlSection.innerHTML = `
      <label style="margin-top:12px; display:block;">
        Backend URL
        <div class="controls" style="margin-top:6px;">
          <input class="input" id="kolBackendUrl" placeholder="http://localhost:8899" type="text" value="${oraclKolBackend.backendUrl}"/>
          <button class="btn" id="testKolBackend">Test</button>
        </div>
      </label>
      <div class="muted tiny" id="kolStatusText" style="margin-top:6px;">Not connected</div>
      <div class="row" style="margin-top:10px;">
        <button class="btn" id="saveKolBackend">Save URL</button>
        <button class="btn ghost" id="scanKolNow">Scan Now</button>
      </div>
    `;
    kolTab.insertBefore(backendUrlSection, kolTab.querySelector('.row'));

    // Add event listeners
    document.getElementById('testKolBackend')?.addEventListener('click', async () => {
      const input = document.getElementById('kolBackendUrl');
      const tempUrl = input.value.trim();
      if (tempUrl) {
        const oldUrl = oraclKolBackend.backendUrl;
        oraclKolBackend.backendUrl = tempUrl;
        const connected = await oraclKolBackend.testConnection();
        const statusText = document.getElementById('kolStatusText');
        if (statusText) {
          statusText.textContent = connected ? 
            '✓ Connection successful' : 
            '✗ Connection failed';
          statusText.style.color = connected ? 'var(--good)' : 'var(--bad)';
        }
        if (!connected) oraclKolBackend.backendUrl = oldUrl;
      }
    });

    document.getElementById('saveKolBackend')?.addEventListener('click', () => {
      const input = document.getElementById('kolBackendUrl');
      const url = input.value.trim();
      if (url) {
        oraclKolBackend.setBackendUrl(url);
        alert('Backend URL saved and reconnecting...');
      }
    });

    document.getElementById('scanKolNow')?.addEventListener('click', async () => {
      const result = await oraclKolBackend.triggerScan();
      if (result) {
        alert('Scan triggered successfully!');
        await oraclKolBackend.updateUI();
      } else {
        alert('Failed to trigger scan. Check backend connection.');
      }
    });
  }

  // Start polling
  oraclKolBackend.startPolling();
});

// Stop polling when page unloads
window.addEventListener('beforeunload', () => {
  oraclKolBackend.stopPolling();
});
