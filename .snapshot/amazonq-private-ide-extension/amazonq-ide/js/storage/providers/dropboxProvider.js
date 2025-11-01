class DropboxProvider {
    constructor() {
        this.apiBase = 'https://api.dropboxapi.com/2';
        this.contentBase = 'https://content.dropboxapi.com/2';
        this.accessToken = null;
    }

    async authenticate(credentials) {
        const { accessToken } = credentials;
        this.accessToken = accessToken;
        
        const response = await fetch(`${this.apiBase}/users/get_current_account`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) throw new Error('Invalid Dropbox credentials');
        
        const userInfo = await response.json();
        
        const quotaResponse = await fetch(`${this.apiBase}/users/get_space_usage`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        const quota = await quotaResponse.json();
        
        return {
            accessToken,
            userInfo: {
                name: userInfo.name.display_name,
                email: userInfo.email,
                id: userInfo.account_id
            },
            quota: {
                used: quota.used,
                allocated: quota.allocation.allocated
            }
        };
    }

    async uploadFile(content, remotePath) {
        const response = await fetch(`${this.contentBase}/files/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Content-Type': 'application/octet-stream',
                'Dropbox-API-Arg': JSON.stringify({
                    path: remotePath,
                    mode: 'overwrite',
                    autorename: false
                })
            },
            body: content
        });

        if (!response.ok) throw new Error(`Upload failed: ${response.statusText}`);
        return await response.json();
    }

    async downloadFile(remotePath) {
        const response = await fetch(`${this.contentBase}/files/download`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Dropbox-API-Arg': JSON.stringify({ path: remotePath })
            }
        });

        if (!response.ok) throw new Error(`Download failed: ${response.statusText}`);
        return await response.arrayBuffer();
    }

    async downloadFromShare(shareUrl, targetPath) {
        const directUrl = shareUrl.replace('dropbox.com/s/', 'dropbox.com/s/raw/');
        
        const response = await fetch(directUrl);
        if (!response.ok) throw new Error(`Download failed: ${response.statusText}`);
        
        const content = await response.arrayBuffer();
        const fs = require('fs').promises;
        await fs.writeFile(targetPath, Buffer.from(content));
        
        return { success: true, path: targetPath, size: content.byteLength };
    }

    async listFiles(remotePath = '') {
        const response = await fetch(`${this.apiBase}/files/list_folder`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ path: remotePath || '' })
        });

        if (!response.ok) throw new Error('Failed to list files');
        const data = await response.json();
        
        return data.entries.map(entry => ({
            name: entry.name,
            path: entry.path_display,
            type: entry['.tag'],
            size: entry.size,
            modified: entry.server_modified
        }));
    }

    async syncWorkspace(workspacePath, options) {
        return { uploaded: [], downloaded: [], conflicts: [], errors: [] };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DropboxProvider;
}
