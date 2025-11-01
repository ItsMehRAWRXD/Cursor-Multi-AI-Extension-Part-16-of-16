/**
 * Amazon Q IDE Backend Server
 * Express.js server for file operations, AI integration, and real-time features
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const WebSocket = require('ws');

// Import custom modules
const AIService = require('./ai-service');
const FileService = require('./file-service');

class AmazonQIDEServer {
    constructor() {
        this.app = express();
        this.server = null;
        this.wss = null;
        this.port = process.env.PORT || 3000;
        this.host = process.env.HOST || 'localhost';
        
        // Services
        this.aiService = new AIService();
        this.fileService = new FileService();
        
        // WebSocket clients
        this.clients = new Map();
        
        this.initialize();
    }

    async initialize() {
        try {
            console.log('Initializing Amazon Q IDE Server...');
            
            // Configure middleware
            this.setupMiddleware();
            
            // Setup routes
            this.setupRoutes();
            
            // Setup WebSocket
            this.setupWebSocket();
            
            // Setup error handling
            this.setupErrorHandling();
            
            console.log('Server initialized successfully!');
            
        } catch (error) {
            console.error('Failed to initialize server:', error);
            process.exit(1);
        }
    }

    setupMiddleware() {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com"],
                    scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: ["'self'", "ws:", "wss:"],
                    fontSrc: ["'self'", "https://fonts.googleapis.com", "https://fonts.gstatic.com", "https://cdn.jsdelivr.net"]
                }
            }
        }));

        // CORS configuration
        this.app.use(cors({
            origin: process.env.NODE_ENV === 'production' 
                ? ['https://amazonq-ide.com'] 
                : ['http://localhost:3000', 'http://127.0.0.1:3000'],
            credentials: true
        }));

        // Compression
        this.app.use(compression());

        // Body parsing
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // Static files
        this.app.use(express.static(path.join(__dirname, '..'), {
            index: ['index.html'],
            maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
        }));

        // Request logging
        this.app.use((req, res, next) => {
            const timestamp = new Date().toISOString();
            console.log(`${timestamp} ${req.method} ${req.path} - ${req.ip}`);
            next();
        });
    }

    setupRoutes() {
        // Health check
        this.app.get('/api/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                version: require('../package.json').version
            });
        });

        // AI Routes
        this.app.post('/api/ai/message', async (req, res) => {
            try {
                const { message, context, options } = req.body;
                
                if (!message) {
                    return res.status(400).json({ error: 'Message is required' });
                }

                const response = await this.aiService.sendMessage(message, context, options);
                res.json({ response });
                
            } catch (error) {
                console.error('AI message error:', error);
                res.status(500).json({ error: 'Failed to process AI message' });
            }
        });

        this.app.post('/api/ai/explain', async (req, res) => {
            try {
                const { code, language, context } = req.body;
                
                if (!code) {
                    return res.status(400).json({ error: 'Code is required' });
                }

                const response = await this.aiService.explainCode(code, language, context);
                res.json({ response });
                
            } catch (error) {
                console.error('AI explain error:', error);
                res.status(500).json({ error: 'Failed to explain code' });
            }
        });

        this.app.post('/api/ai/optimize', async (req, res) => {
            try {
                const { code, language, options } = req.body;
                
                if (!code) {
                    return res.status(400).json({ error: 'Code is required' });
                }

                const response = await this.aiService.optimizeCode(code, language, options);
                res.json({ response });
                
            } catch (error) {
                console.error('AI optimize error:', error);
                res.status(500).json({ error: 'Failed to optimize code' });
            }
        });

        this.app.post('/api/ai/debug', async (req, res) => {
            try {
                const { code, language, error } = req.body;
                
                if (!code) {
                    return res.status(400).json({ error: 'Code is required' });
                }

                const response = await this.aiService.debugCode(code, language, error);
                res.json({ response });
                
            } catch (error) {
                console.error('AI debug error:', error);
                res.status(500).json({ error: 'Failed to debug code' });
            }
        });

        this.app.post('/api/ai/generate-tests', async (req, res) => {
            try {
                const { code, language, framework } = req.body;
                
                if (!code) {
                    return res.status(400).json({ error: 'Code is required' });
                }

                const response = await this.aiService.generateTests(code, language, framework);
                res.json({ response });
                
            } catch (error) {
                console.error('AI generate tests error:', error);
                res.status(500).json({ error: 'Failed to generate tests' });
            }
        });

        // File Routes
        this.app.get('/api/files/workspace', async (req, res) => {
            try {
                const { path: workspacePath } = req.query;
                
                if (!workspacePath) {
                    return res.status(400).json({ error: 'Workspace path is required' });
                }

                const files = await this.fileService.getWorkspaceStructure(workspacePath);
                res.json({ files });
                
            } catch (error) {
                console.error('Get workspace error:', error);
                res.status(500).json({ error: 'Failed to get workspace structure' });
            }
        });

        this.app.get('/api/files/content', async (req, res) => {
            try {
                const { path: filePath } = req.query;
                
                if (!filePath) {
                    return res.status(400).json({ error: 'File path is required' });
                }

                const content = await this.fileService.readFile(filePath);
                res.json({ content });
                
            } catch (error) {
                console.error('Read file error:', error);
                res.status(500).json({ error: 'Failed to read file' });
            }
        });

        this.app.post('/api/files/save', async (req, res) => {
            try {
                const { path: filePath, content } = req.body;
                
                if (!filePath || content === undefined) {
                    return res.status(400).json({ error: 'File path and content are required' });
                }

                await this.fileService.saveFile(filePath, content);
                res.json({ success: true });
                
                // Broadcast file change to WebSocket clients
                this.broadcastFileChange(filePath, 'saved');
                
            } catch (error) {
                console.error('Save file error:', error);
                res.status(500).json({ error: 'Failed to save file' });
            }
        });

        this.app.post('/api/files/create', async (req, res) => {
            try {
                const { path: filePath, content = '', type = 'file' } = req.body;
                
                if (!filePath) {
                    return res.status(400).json({ error: 'File path is required' });
                }

                await this.fileService.createFile(filePath, content, type);
                res.json({ success: true });
                
                // Broadcast file change to WebSocket clients
                this.broadcastFileChange(filePath, 'created');
                
            } catch (error) {
                console.error('Create file error:', error);
                res.status(500).json({ error: 'Failed to create file' });
            }
        });

        this.app.delete('/api/files', async (req, res) => {
            try {
                const { path: filePath } = req.query;
                
                if (!filePath) {
                    return res.status(400).json({ error: 'File path is required' });
                }

                await this.fileService.deleteFile(filePath);
                res.json({ success: true });
                
                // Broadcast file change to WebSocket clients
                this.broadcastFileChange(filePath, 'deleted');
                
            } catch (error) {
                console.error('Delete file error:', error);
                res.status(500).json({ error: 'Failed to delete file' });
            }
        });

        this.app.get('/api/files/search', async (req, res) => {
            try {
                const { query, path: searchPath, type = 'all' } = req.query;
                
                if (!query) {
                    return res.status(400).json({ error: 'Search query is required' });
                }

                const results = await this.fileService.searchFiles(query, searchPath, type);
                res.json({ results });
                
            } catch (error) {
                console.error('Search files error:', error);
                res.status(500).json({ error: 'Failed to search files' });
            }
        });

        // Git Routes
        this.app.get('/api/git/status', async (req, res) => {
            try {
                const { path: repoPath } = req.query;
                
                if (!repoPath) {
                    return res.status(400).json({ error: 'Repository path is required' });
                }

                const status = await this.fileService.getGitStatus(repoPath);
                res.json({ status });
                
            } catch (error) {
                console.error('Git status error:', error);
                res.status(500).json({ error: 'Failed to get git status' });
            }
        });

        this.app.post('/api/git/commit', async (req, res) => {
            try {
                const { path: repoPath, message, files } = req.body;
                
                if (!repoPath || !message) {
                    return res.status(400).json({ error: 'Repository path and commit message are required' });
                }

                const result = await this.fileService.commitChanges(repoPath, message, files);
                res.json({ result });
                
            } catch (error) {
                console.error('Git commit error:', error);
                res.status(500).json({ error: 'Failed to commit changes' });
            }
        });

        // Terminal Routes
        this.app.post('/api/terminal/execute', async (req, res) => {
            try {
                const { command, path: workingDirectory } = req.body;
                
                if (!command) {
                    return res.status(400).json({ error: 'Command is required' });
                }

                const result = await this.fileService.executeCommand(command, workingDirectory);
                res.json({ result });
                
            } catch (error) {
                console.error('Terminal execute error:', error);
                res.status(500).json({ error: 'Failed to execute command' });
            }
        });

        // Extensions Routes
        this.app.get('/api/extensions', async (req, res) => {
            try {
                const extensions = await this.fileService.getInstalledExtensions();
                res.json({ extensions });
                
            } catch (error) {
                console.error('Get extensions error:', error);
                res.status(500).json({ error: 'Failed to get extensions' });
            }
        });

        this.app.post('/api/extensions/install', async (req, res) => {
            try {
                const { extensionId, version } = req.body;
                
                if (!extensionId) {
                    return res.status(400).json({ error: 'Extension ID is required' });
                }

                const result = await this.fileService.installExtension(extensionId, version);
                res.json({ result });
                
            } catch (error) {
                console.error('Install extension error:', error);
                res.status(500).json({ error: 'Failed to install extension' });
            }
        });

        // Settings Routes
        this.app.get('/api/settings', async (req, res) => {
            try {
                const settings = await this.fileService.getSettings();
                res.json({ settings });
                
            } catch (error) {
                console.error('Get settings error:', error);
                res.status(500).json({ error: 'Failed to get settings' });
            }
        });

        this.app.post('/api/settings', async (req, res) => {
            try {
                const { settings } = req.body;
                
                if (!settings) {
                    return res.status(400).json({ error: 'Settings are required' });
                }

                await this.fileService.saveSettings(settings);
                res.json({ success: true });
                
            } catch (error) {
                console.error('Save settings error:', error);
                res.status(500).json({ error: 'Failed to save settings' });
            }
        });

        // Catch-all route for SPA
        this.app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, '..', 'index.html'));
        });
    }

    setupWebSocket() {
        this.wss = new WebSocket.Server({ 
            port: 3002
        });

        this.wss.on('connection', (ws, req) => {
            const clientId = uuidv4();
            this.clients.set(clientId, ws);
            
            console.log(`WebSocket client connected: ${clientId}`);
            
            ws.on('message', async (message) => {
                try {
                    const data = JSON.parse(message);
                    await this.handleWebSocketMessage(clientId, data);
                } catch (error) {
                    console.error('WebSocket message error:', error);
                    ws.send(JSON.stringify({ error: 'Invalid message format' }));
                }
            });

            ws.on('close', () => {
                console.log(`WebSocket client disconnected: ${clientId}`);
                this.clients.delete(clientId);
            });

            ws.on('error', (error) => {
                console.error(`WebSocket client error (${clientId}):`, error);
                this.clients.delete(clientId);
            });

            // Send welcome message
            ws.send(JSON.stringify({
                type: 'connected',
                clientId,
                timestamp: new Date().toISOString()
            }));
        });
    }

    async handleWebSocketMessage(clientId, data) {
        const ws = this.clients.get(clientId);
        if (!ws) return;

        try {
            switch (data.type) {
                case 'ai_message':
                    const response = await this.aiService.sendMessage(data.message, data.context);
                    ws.send(JSON.stringify({
                        type: 'ai_response',
                        response,
                        timestamp: new Date().toISOString()
                    }));
                    break;

                case 'file_watch':
                    // Start watching file for changes
                    this.fileService.watchFile(data.path, (changeType, filePath) => {
                        ws.send(JSON.stringify({
                            type: 'file_change',
                            changeType,
                            filePath,
                            timestamp: new Date().toISOString()
                        }));
                    });
                    break;

                case 'terminal_input':
                    // Handle terminal input
                    const result = await this.fileService.executeCommand(data.command, data.workingDirectory);
                    ws.send(JSON.stringify({
                        type: 'terminal_output',
                        result,
                        timestamp: new Date().toISOString()
                    }));
                    break;

                default:
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'Unknown message type',
                        timestamp: new Date().toISOString()
                    }));
            }
        } catch (error) {
            console.error('WebSocket message handling error:', error);
            ws.send(JSON.stringify({
                type: 'error',
                message: error.message,
                timestamp: new Date().toISOString()
            }));
        }
    }

    broadcastFileChange(filePath, changeType) {
        const message = JSON.stringify({
            type: 'file_change',
            filePath,
            changeType,
            timestamp: new Date().toISOString()
        });

        this.clients.forEach((ws, clientId) => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(message);
            }
        });
    }

    setupErrorHandling() {
        // 404 handler
        this.app.use((req, res) => {
            res.status(404).json({ error: 'Not found' });
        });

        // Global error handler
        this.app.use((error, req, res, next) => {
            console.error('Server error:', error);
            res.status(500).json({ error: 'Internal server error' });
        });

        // Graceful shutdown
        process.on('SIGTERM', () => this.shutdown());
        process.on('SIGINT', () => this.shutdown());
    }

    async start() {
        return new Promise((resolve, reject) => {
            try {
                this.server = this.app.listen(this.port, this.host, () => {
                    console.log(`Amazon Q IDE Server running at http://${this.host}:${this.port}`);
                    console.log(`WebSocket server available at ws://${this.host}:${this.port}/ws`);
                    resolve();
                });

                this.server.on('error', (error) => {
                    console.error('Server start error:', error);
                    reject(error);
                });

            } catch (error) {
                reject(error);
            }
        });
    }

    async shutdown() {
        console.log('Shutting down Amazon Q IDE Server...');
        
        // Close WebSocket connections
        this.clients.forEach((ws) => {
            ws.close();
        });
        
        // Close HTTP server
        if (this.server) {
            this.server.close(() => {
                console.log('Server shutdown complete');
                process.exit(0);
            });
        } else {
            process.exit(0);
        }
    }
}

// Start server if this file is run directly
if (require.main === module) {
    const server = new AmazonQIDEServer();
    
    server.start().catch((error) => {
        console.error('Failed to start server:', error);
        process.exit(1);
    });
}

module.exports = AmazonQIDEServer;
