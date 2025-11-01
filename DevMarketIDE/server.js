const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const cors = require('cors');

const app = express();
const PORT = 3001;
const WORKSPACE = path.join(__dirname, 'workspace');

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Ensure workspace exists
fs.mkdir(WORKSPACE, { recursive: true }).catch(() => {});

// File operations
app.get('/api/files', async (req, res) => {
    try {
        const files = await fs.readdir(WORKSPACE);
        const fileList = await Promise.all(files.map(async (file) => {
            const filePath = path.join(WORKSPACE, file);
            const stats = await fs.stat(filePath);
            return {
                name: file,
                size: stats.size,
                modified: stats.mtime
            };
        }));
        res.json(fileList);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/files/:filename', async (req, res) => {
    try {
        const content = await fs.readFile(path.join(WORKSPACE, req.params.filename), 'utf8');
        res.json({ content });
    } catch (error) {
        res.status(404).json({ error: 'File not found' });
    }
});

app.post('/api/files/:filename', async (req, res) => {
    try {
        await fs.writeFile(path.join(WORKSPACE, req.params.filename), req.body.content);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/files/:filename', async (req, res) => {
    try {
        await fs.unlink(path.join(WORKSPACE, req.params.filename));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Code execution
app.post('/api/execute', (req, res) => {
    const { code, language } = req.body;
    
    if (language === 'javascript') {
        try {
            const result = eval(code);
            res.json({ output: String(result) });
        } catch (error) {
            res.json({ error: error.message });
        }
    } else {
        res.status(400).json({ error: 'Unsupported language' });
    }
});

app.listen(PORT, () => {
    console.log(`DevMarket IDE Server running on http://localhost:${PORT}`);
});