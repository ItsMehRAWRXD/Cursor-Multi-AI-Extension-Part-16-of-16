class DebugManager {
    constructor(ide) {
        this.ide = ide;
        this.breakpoints = new Map();
        this.variables = new Map();
        this.callStack = [];
        this.isDebugging = false;
        this.currentLine = null;
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        if (this.ide.editor) {
            this.ide.editor.on('gutterClick', (cm, line) => {
                this.toggleBreakpoint(line);
            });
        }
    }

    toggleBreakpoint(line) {
        const filePath = this.getCurrentFilePath();
        if (!filePath) return;

        const key = `${filePath}:${line}`;
        
        if (this.breakpoints.has(key)) {
            this.breakpoints.delete(key);
            this.removeBreakpointMarker(line);
        } else {
            this.breakpoints.set(key, { filePath, line, enabled: true });
            this.addBreakpointMarker(line);
        }
        
        this.updateBreakpointsPanel();
    }

    addBreakpointMarker(line) {
        if (!this.ide.editor) return;
        
        const marker = document.createElement('div');
        marker.className = 'breakpoint-marker';
        marker.innerHTML = '●';
        marker.style.color = '#e51400';
        
        this.ide.editor.setGutterMarker(line, 'breakpoints', marker);
    }

    removeBreakpointMarker(line) {
        if (!this.ide.editor) return;
        this.ide.editor.setGutterMarker(line, 'breakpoints', null);
    }

    getCurrentFilePath() {
        if (!this.ide.activeTab) return null;
        const tabData = this.ide.openTabs.get(this.ide.activeTab);
        return tabData ? tabData.filePath : null;
    }

    startDebugging() {
        this.isDebugging = true;
        this.callStack = [
            { function: 'main', file: 'index.js', line: 1 },
            { function: 'processData', file: 'utils.js', line: 15 }
        ];
        this.variables.set('data', { type: 'Array', value: '[1, 2, 3]' });
        this.variables.set('result', { type: 'Object', value: '{ success: true }' });
        
        this.updateDebugPanel();
        this.ide.showSuccess('Debugging started');
    }

    stopDebugging() {
        this.isDebugging = false;
        this.callStack = [];
        this.variables.clear();
        this.currentLine = null;
        
        this.updateDebugPanel();
        this.ide.showInfo('Debugging stopped');
    }

    stepOver() {
        if (!this.isDebugging) return;
        this.currentLine = (this.currentLine || 0) + 1;
        this.updateDebugPanel();
    }

    stepInto() {
        if (!this.isDebugging) return;
        this.callStack.push({ function: 'helper', file: 'utils.js', line: 25 });
        this.updateDebugPanel();
    }

    stepOut() {
        if (!this.isDebugging) return;
        if (this.callStack.length > 1) {
            this.callStack.pop();
        }
        this.updateDebugPanel();
    }

    updateDebugPanel() {
        this.updateVariablesPanel();
        this.updateCallStackPanel();
        this.updateBreakpointsPanel();
    }

    updateVariablesPanel() {
        const container = document.getElementById('debug-variables');
        if (!container) return;

        container.innerHTML = `
            <div class="debug-section">
                <h4>Variables</h4>
                ${Array.from(this.variables.entries()).map(([name, info]) => `
                    <div class="variable-item">
                        <span class="var-name">${name}</span>
                        <span class="var-type">${info.type}</span>
                        <span class="var-value">${info.value}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    updateCallStackPanel() {
        const container = document.getElementById('debug-callstack');
        if (!container) return;

        container.innerHTML = `
            <div class="debug-section">
                <h4>Call Stack</h4>
                ${this.callStack.map((frame, i) => `
                    <div class="callstack-item ${i === this.callStack.length - 1 ? 'active' : ''}">
                        <span class="frame-function">${frame.function}</span>
                        <span class="frame-location">${frame.file}:${frame.line}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    updateBreakpointsPanel() {
        const container = document.getElementById('debug-breakpoints');
        if (!container) return;

        container.innerHTML = `
            <div class="debug-section">
                <h4>Breakpoints</h4>
                ${Array.from(this.breakpoints.values()).map(bp => `
                    <div class="breakpoint-item">
                        <input type="checkbox" ${bp.enabled ? 'checked' : ''} 
                               onchange="ide.debugManager.toggleBreakpointEnabled('${bp.filePath}:${bp.line}')">
                        <span>${bp.filePath}:${bp.line + 1}</span>
                        <button onclick="ide.debugManager.removeBreakpoint('${bp.filePath}:${bp.line}')">×</button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    toggleBreakpointEnabled(key) {
        const bp = this.breakpoints.get(key);
        if (bp) {
            bp.enabled = !bp.enabled;
            this.updateBreakpointsPanel();
        }
    }

    removeBreakpoint(key) {
        const bp = this.breakpoints.get(key);
        if (bp) {
            this.breakpoints.delete(key);
            this.removeBreakpointMarker(bp.line);
            this.updateBreakpointsPanel();
        }
    }

    clearAllBreakpoints() {
        this.breakpoints.forEach(bp => {
            this.removeBreakpointMarker(bp.line);
        });
        this.breakpoints.clear();
        this.updateBreakpointsPanel();
    }

    evaluateExpression(expression) {
        try {
            const result = eval(expression);
            return { success: true, result: String(result) };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}
