class CloudExplorer {
    constructor() {
        this.apiBase = 'http://localhost:3000/api/cloud';
        this.connectedProviders = new Set();
    }

    async connectProvider(provider, credentials) {
        try {
            const response = await fetch(`${this.apiBase}/connect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider, credentials })
            });
            const result = await response.json();
            
            if (result.success) {
                this.connectedProviders.add(provider);
                this.updateConnectionStatus();
            }
            return result;
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async importFromUrl(url, targetPath) {
        try {
            const response = await fetch(`${this.apiBase}/import`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, targetPath })
            });
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async syncWorkspace(provider, workspacePath, options = {}) {
        try {
            const response = await fetch(`${this.apiBase}/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider, workspacePath, options })
            });
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async listFiles(provider, path = '') {
        try {
            const response = await fetch(`${this.apiBase}/list?provider=${provider}&path=${encodeURIComponent(path)}`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    showConnectDialog() {
        const dialog = document.getElementById('cloud-connect-dialog');
        if (dialog) dialog.classList.remove('hidden');
    }

    showImportDialog() {
        const dialog = document.getElementById('cloud-import-dialog');
        if (dialog) dialog.classList.remove('hidden');
    }

    updateConnectionStatus() {
        const statusEl = document.querySelector('.cloud-status');
        if (statusEl) {
            const connected = this.connectedProviders.size > 0;
            statusEl.querySelector('.status-indicator').className = `status-indicator ${connected ? 'online' : 'offline'}`;
            statusEl.querySelector('.status-text').textContent = connected ? `Connected (${this.connectedProviders.size})` : 'Offline';
        }
    }

    render() {
        return `
            <div class="cloud-explorer">
                <div class="cloud-toolbar">
                    <button onclick="cloudExplorer.showConnectDialog()">Connect Cloud</button>
                    <button onclick="cloudExplorer.showImportDialog()">Import from URL</button>
                    <div class="cloud-status">
                        <span class="status-indicator offline"></span>
                        <span class="status-text">Offline</span>
                    </div>
                </div>
                <div id="cloud-providers" class="cloud-providers"></div>
                <div id="cloud-connect-dialog" class="dialog hidden">
                    <div class="dialog-content">
                        <h3>Connect Cloud Storage</h3>
                        <select id="provider-select">
                            <option value="dropbox">Dropbox</option>
                            <option value="googledrive">Google Drive</option>
                            <option value="s3">Amazon S3</option>
                        </select>
                        <input type="text" id="access-token" placeholder="Access Token">
                        <button onclick="cloudExplorer.handleConnect()">Connect</button>
                        <button onclick="this.closest('.dialog').classList.add('hidden')">Cancel</button>
                    </div>
                </div>
                <div id="cloud-import-dialog" class="dialog hidden">
                    <div class="dialog-content">
                        <h3>Import from URL</h3>
                        <input type="url" id="import-url" placeholder="https://dropbox.com/s/... or direct URL">
                        <input type="text" id="import-target" placeholder="Target path">
                        <button onclick="cloudExplorer.handleImport()">Import</button>
                        <button onclick="this.closest('.dialog').classList.add('hidden')">Cancel</button>
                    </div>
                </div>
            </div>
        `;
    }

    async handleConnect() {
        const provider = document.getElementById('provider-select').value;
        const accessToken = document.getElementById('access-token').value;
        
        const result = await this.connectProvider(provider, { accessToken });
        
        if (result.success) {
            alert(`Connected to ${provider}`);
            document.getElementById('cloud-connect-dialog').classList.add('hidden');
        } else {
            alert(`Connection failed: ${result.error}`);
        }
    }

    async handleImport() {
        const url = document.getElementById('import-url').value;
        const targetPath = document.getElementById('import-target').value;
        
        const result = await this.importFromUrl(url, targetPath);
        
        if (result.success) {
            alert('Import successful');
            document.getElementById('cloud-import-dialog').classList.add('hidden');
        } else {
            alert(`Import failed: ${result.error}`);
        }
    }
}

const cloudExplorer = new CloudExplorer();
