const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8081;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Directory to store conversation data
const DATA_DIR = path.join(__dirname, 'data');
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json');
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.json');
const TRAINING_FILE = path.join(DATA_DIR, 'training_data.json');

// Ensure data directory exists
async function ensureDataDir() {
    try {
        await fs.access(DATA_DIR);
    } catch (error) {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
}

// Initialize storage files
async function initializeStorage() {
    await ensureDataDir();

    try {
        // Create conversations file if it doesn't exist
        await fs.access(CONVERSATIONS_FILE);
    } catch (error) {
        await fs.writeFile(CONVERSATIONS_FILE, JSON.stringify([]));
    }

    try {
        // Create analytics file if it doesn't exist
        await fs.access(ANALYTICS_FILE);
    } catch (error) {
        await fs.writeFile(ANALYTICS_FILE, JSON.stringify({
            agentMetrics: {},
            swarmMetrics: {},
            codeFlowMetrics: {},
            introspectionLogs: []
        }));
    }

    try {
        // Create training data file if it doesn't exist
        await fs.access(TRAINING_FILE);
    } catch (error) {
        await fs.writeFile(TRAINING_FILE, JSON.stringify([]));
    }
}

// Conversation storage endpoints
app.post('/api/save-conversations', async (req, res) => {
    try {
        const { conversations } = req.body;
        if (!Array.isArray(conversations)) {
            return res.status(400).json({ error: 'Conversations must be an array' });
        }

        await fs.writeFile(CONVERSATIONS_FILE, JSON.stringify(conversations, null, 2));
        res.status(200).json({ success: true, count: conversations.length });
    } catch (error) {
        console.error('Error saving conversations:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/load-conversations', async (req, res) => {
    try {
        const data = await fs.readFile(CONVERSATIONS_FILE, 'utf-8');
        const conversations = JSON.parse(data);
        res.status(200).json({ conversations });
    } catch (error) {
        console.error('Error loading conversations:', error);
        res.status(200).json({ conversations: [] });
    }
});

app.get('/api/conversations/stats', async (req, res) => {
    try {
        const data = await fs.readFile(CONVERSATIONS_FILE, 'utf-8');
        const conversations = JSON.parse(data);

        const stats = {
            total: conversations.length,
            byAgent: {},
            byTimestamp: {
                today: 0,
                week: 0,
                month: 0
            },
            avgInteractionLength: 0
        };

        const now = new Date();
        const oneDay = 24 * 60 * 60 * 1000;
        const oneWeek = 7 * oneDay;
        const oneMonth = 30 * oneDay;

        conversations.forEach(conv => {
            // Count by agent
            stats.byAgent[conv.agent] = (stats.byAgent[conv.agent] || 0) + 1;

            // Count by timestamp
            const convTime = new Date(conv.timestamp);
            const diff = now - convTime;

            if (diff <= oneDay) stats.byTimestamp.today++;
            if (diff <= oneWeek) stats.byTimestamp.week++;
            if (diff <= oneMonth) stats.byTimestamp.month++;

            // Calculate interaction length
            stats.avgInteractionLength += (conv.input?.length || 0) + (conv.output?.length || 0);
        });

        stats.avgInteractionLength = conversations.length > 0 ?
            Math.round(stats.avgInteractionLength / conversations.length) : 0;

        res.status(200).json({ stats });
    } catch (error) {
        console.error('Error getting conversation stats:', error);
        res.status(500).json({ error: error.message });
    }
});

// Analytics storage endpoints
app.post('/api/analytics/track', async (req, res) => {
    try {
        const analyticsData = req.body;
        const data = await fs.readFile(ANALYTICS_FILE, 'utf-8');
        const analytics = JSON.parse(data);

        // Add timestamp if not provided
        if (!analyticsData.timestamp) {
            analyticsData.timestamp = new Date().toISOString();
        }

        // Update metrics based on type
        if (analyticsData.type === 'agent') {
            if (!analytics.agentMetrics[analyticsData.agent]) {
                analytics.agentMetrics[analyticsData.agent] = {
                    totalTasks: 0,
                    successCount: 0,
                    errorCount: 0,
                    totalLatency: 0,
                    avgEntropy: 0
                };
            }

            const agent = analytics.agentMetrics[analyticsData.agent];
            agent.totalTasks++;
            if (analyticsData.success) agent.successCount++;
            else agent.errorCount++;
            agent.totalLatency += analyticsData.latency || 0;
            agent.avgEntropy = (agent.avgEntropy * (agent.totalTasks - 1) + (analyticsData.entropy || 0)) / agent.totalTasks;
        }

        if (analyticsData.type === 'swarm') {
            if (!analytics.swarmMetrics[analyticsData.swarmId]) {
                analytics.swarmMetrics[analyticsData.swarmId] = {
                    collaborationCount: 0,
                    twinsieSyncs: 0,
                    fallbackTriggers: 0
                };
            }

            const swarm = analytics.swarmMetrics[analyticsData.swarmId];
            if (analyticsData.action === 'collaboration') swarm.collaborationCount++;
            if (analyticsData.action === 'twinsie_sync') swarm.twinsieSyncs++;
            if (analyticsData.action === 'fallback') swarm.fallbackTriggers++;
        }

        if (analyticsData.type === 'introspection') {
            analytics.introspectionLogs.push(analyticsData);
            // Keep only last 1000 logs
            if (analytics.introspectionLogs.length > 1000) {
                analytics.introspectionLogs = analytics.introspectionLogs.slice(-1000);
            }
        }

        await fs.writeFile(ANALYTICS_FILE, JSON.stringify(analytics, null, 2));
        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error tracking analytics:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/analytics', async (req, res) => {
    try {
        const data = await fs.readFile(ANALYTICS_FILE, 'utf-8');
        const analytics = JSON.parse(data);
        res.status(200).json(analytics);
    } catch (error) {
        console.error('Error loading analytics:', error);
        res.status(200).json({
            agentMetrics: {},
            swarmMetrics: {},
            codeFlowMetrics: {},
            introspectionLogs: []
        });
    }
});

// Training data endpoints
app.post('/api/training/add', async (req, res) => {
    try {
        const trainingData = req.body;
        const data = await fs.readFile(TRAINING_FILE, 'utf-8');
        const training = JSON.parse(data);

        // Add timestamp
        trainingData.timestamp = new Date().toISOString();

        // Add to training data
        training.push(trainingData);

        // Keep only last 10000 entries for training
        if (training.length > 10000) {
            training.splice(0, training.length - 10000);
        }

        await fs.writeFile(TRAINING_FILE, JSON.stringify(training, null, 2));
        res.status(200).json({ success: true, count: training.length });
    } catch (error) {
        console.error('Error adding training data:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/training', async (req, res) => {
    try {
        const data = await fs.readFile(TRAINING_FILE, 'utf-8');
        const training = JSON.parse(data);
        res.status(200).json({ training });
    } catch (error) {
        console.error('Error loading training data:', error);
        res.status(200).json({ training: [] });
    }
});

// Machine learning training endpoint
app.post('/api/ml/train', async (req, res) => {
    try {
        const { modelType, epochs = 10 } = req.body;

        // Load training data
        const data = await fs.readFile(TRAINING_FILE, 'utf-8');
        const trainingData = JSON.parse(data);

        if (trainingData.length === 0) {
            return res.status(400).json({ error: 'No training data available' });
        }

        // Simple training simulation (in a real implementation, you'd use TensorFlow.js or similar)
        const trainingResult = {
            modelType,
            epochs,
            samples: trainingData.length,
            accuracy: Math.random() * 0.3 + 0.7, // Simulated accuracy
            loss: Math.random() * 0.5,
            trainedAt: new Date().toISOString()
        };

        res.status(200).json({ success: true, trainingResult });
    } catch (error) {
        console.error('Error training ML model:', error);
        res.status(500).json({ error: error.message });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Initialize and start server
async function startServer() {
    await initializeStorage();
    app.listen(PORT, () => {
        console.log(`🚀 Conversation Analytics Server running on http://localhost:${PORT}`);
        console.log(`📊 Analytics API available at /api/analytics`);
        console.log(`💾 Conversation storage at /api/save-conversations`);
        console.log(`🧬 Training data at /api/training`);
        console.log(`🤖 ML training at /api/ml/train`);
    });
}

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
