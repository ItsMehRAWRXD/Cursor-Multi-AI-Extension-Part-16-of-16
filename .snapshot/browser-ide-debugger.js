const puppeteer = require('puppeteer');
const express = require('express');
const app = express();

class BrowserIDEDebugger {
    constructor() {
        this.browser = null;
        this.page = null;
    }

    async init() {
        this.browser = await puppeteer.launch({
            headless: false,
            devtools: true,
            args: ['--remote-debugging-port=9222']
        });
        this.page = await this.browser.newPage();
        
        // Enable console logging
        this.page.on('console', msg => console.log('PAGE LOG:', msg.text()));
        this.page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
    }

    async debugIDE(url) {
        await this.page.goto(url);
        
        // Check for common IDE issues
        const issues = await this.page.evaluate(() => {
            const problems = [];
            
            // Check for JavaScript errors
            if (window.onerror) problems.push('JavaScript errors detected');
            
            // Check for missing elements
            if (!document.querySelector('.editor')) problems.push('Editor element missing');
            if (!document.querySelector('.toolbar')) problems.push('Toolbar element missing');
            
            // Check for CSS issues
            const body = getComputedStyle(document.body);
            if (body.backgroundColor === 'rgba(0, 0, 0, 0)') problems.push('Background not set');
            
            return problems;
        });
        
        return issues;
    }

    async takeScreenshot(filename) {
        await this.page.screenshot({ path: filename, fullPage: true });
    }

    async getPerformanceMetrics() {
        const metrics = await this.page.metrics();
        return {
            JSHeapUsedSize: Math.round(metrics.JSHeapUsedSize / 1024 / 1024) + ' MB',
            JSHeapTotalSize: Math.round(metrics.JSHeapTotalSize / 1024 / 1024) + ' MB',
            ScriptDuration: metrics.ScriptDuration + ' ms',
            TaskDuration: metrics.TaskDuration + ' ms'
        };
    }

    async fixCommonIssues() {
        await this.page.evaluate(() => {
            // Fix white screen issues
            if (document.body.style.backgroundColor === '') {
                document.body.style.backgroundColor = '#1e1e1e';
            }
            
            // Fix missing CSS
            if (!document.querySelector('style')) {
                const style = document.createElement('style');
                style.textContent = `
                    body { margin: 0; padding: 0; font-family: 'Segoe UI', Arial; }
                    .container { max-width: 100%; margin: 0 auto; }
                `;
                document.head.appendChild(style);
            }
            
            // Fix broken JavaScript
            window.onerror = function(msg, url, line) {
                console.error('Fixed JS Error:', msg, 'at', url, ':', line);
                return true;
            };
        });
    }
}

// Express API for IDE debugging
app.use(express.json());
app.use(express.static('.'));

const debugger = new BrowserIDEDebugger();

app.post('/debug/init', async (req, res) => {
    try {
        await debugger.init();
        res.json({ status: 'Chrome DevTools initialized' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/debug/ide', async (req, res) => {
    try {
        const { url } = req.body;
        const issues = await debugger.debugIDE(url);
        const metrics = await debugger.getPerformanceMetrics();
        
        res.json({ issues, metrics });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/debug/fix', async (req, res) => {
    try {
        await debugger.fixCommonIssues();
        await debugger.takeScreenshot('ide-fixed.png');
        res.json({ status: 'Common issues fixed', screenshot: 'ide-fixed.png' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3002, () => {
    console.log('🔧 Browser IDE Debugger running on http://localhost:3002');
    console.log('Chrome DevTools MCP integration ready');
});

module.exports = BrowserIDEDebugger;