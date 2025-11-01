/**
 * Panels Management
 * Handles bottom panels, right panels, and panel interactions
 */

class Panels {
    constructor(ide) {
        this.ide = ide;
        this.activeBottomPanel = 'terminal';
        this.rightPanelVisible = false;
        this.panelHeights = new Map();
        
        this.initialize();
    }

    initialize() {
        console.log('Initializing Panels...');
        this.setupEventListeners();
        this.initializeBottomPanels();
        this.initializeRightPanel();
    }

    setupEventListeners() {
        // Bottom panel tab clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.panel-tab')) {
                const tab = e.target.closest('.panel-tab');
                this.switchBottomPanel(tab.dataset.panel);
            }
        });

        // Panel resize handles
        document.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('resize-handle')) {
                this.startResize(e);
            }
        });

        // Panel toggle buttons
        document.addEventListener('click', (e) => {
            if (e.target.closest('#toggle-insights')) {
                this.toggleRightPanel();
            }
        });
    }

    initializeBottomPanels() {
        // Initialize terminal panel
        this.initializeTerminalPanel();
        
        // Initialize output panel
        this.initializeOutputPanel();
        
        // Initialize problems panel
        this.initializeProblemsPanel();
        
        // Initialize debug panel
        this.initializeDebugPanel();
        
        // Initialize copilot panel
        this.initializeCopilotPanel();
    }

    initializeTerminalPanel() {
        const panel = document.getElementById('terminal-panel');
        if (!panel) return;

        // Terminal is initialized in main.js
        // This is just for panel-specific setup
    }

    initializeOutputPanel() {
        const panel = document.getElementById('output-panel');
        if (!panel) return;

        const outputContent = document.getElementById('output-content');
        if (outputContent) {
            outputContent.innerHTML = `
                <div class="output-header">
                    <span>Output</span>
                    <div class="output-actions">
                        <button class="btn btn-sm btn-secondary" onclick="ide.panels.clearOutput()">
                            <i class="fas fa-trash"></i>
                            Clear
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.panels.saveOutput()">
                            <i class="fas fa-save"></i>
                            Save
                        </button>
                    </div>
                </div>
                <div class="output-content" id="output-text">
                    <div class="output-line">
                        <span class="timestamp">[${new Date().toLocaleTimeString()}]</span>
                        <span class="message">Amazon Q IDE started</span>
                    </div>
                </div>
            `;
        }
    }

    initializeProblemsPanel() {
        const panel = document.getElementById('problems-panel');
        if (!panel) return;

        const problemsContent = document.getElementById('problems-content');
        if (problemsContent) {
            problemsContent.innerHTML = `
                <div class="problems-header">
                    <span>Problems</span>
                    <div class="problems-actions">
                        <button class="btn btn-sm btn-secondary" onclick="ide.panels.refreshProblems()">
                            <i class="fas fa-sync"></i>
                            Refresh
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.panels.clearProblems()">
                            <i class="fas fa-trash"></i>
                            Clear
                        </button>
                    </div>
                </div>
                <div class="problems-list" id="problems-list">
                    <div class="empty-state">
                        <i class="fas fa-check-circle"></i>
                        <p>No problems detected</p>
                    </div>
                </div>
            `;
        }
    }

    initializeDebugPanel() {
        const panel = document.getElementById('debug-panel');
        if (!panel) return;

        const debugContent = document.getElementById('debug-content');
        if (debugContent) {
            debugContent.innerHTML = `
                <div class="debug-header">
                    <span>Debugger</span>
                    <div class="debug-actions">
                        <button class="btn btn-sm btn-primary" onclick="ide.debugManager.startDebugging()">
                            <i class="fas fa-play"></i> Start (F5)
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.debugManager.stopDebugging()">
                            <i class="fas fa-stop"></i> Stop
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.debugManager.stepOver()">
                            <i class="fas fa-step-forward"></i> Step Over (F10)
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.debugManager.stepInto()">
                            <i class="fas fa-level-down-alt"></i> Step Into (F11)
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.debugManager.stepOut()">
                            <i class="fas fa-level-up-alt"></i> Step Out (Shift+F11)
                        </button>
                    </div>
                </div>
                <div class="debug-panels">
                    <div id="debug-variables" class="debug-section"></div>
                    <div id="debug-callstack" class="debug-section"></div>
                    <div id="debug-breakpoints" class="debug-section"></div>
                    <div class="debug-console">
                        <div id="debug-console-output" class="console-output"></div>
                        <input type="text" id="debug-console-input" placeholder="Evaluate expression...">
                    </div>
                </div>
            `;
        }
    }

    initializeCopilotPanel() {
        const panel = document.getElementById('copilot-panel');
        if (!panel) return;

        const copilotSuggestions = document.getElementById('copilot-suggestions');
        if (copilotSuggestions) {
            copilotSuggestions.innerHTML = `
                <div class="copilot-header">
                    <span>Co-Pilot Suggestions</span>
                    <div class="copilot-actions">
                        <button class="btn btn-sm btn-secondary" onclick="ide.panels.refreshCopilot()">
                            <i class="fas fa-sync"></i>
                            Refresh
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="ide.panels.clearCopilot()">
                            <i class="fas fa-trash"></i>
                            Clear
                        </button>
                    </div>
                </div>
                <div class="copilot-content" id="copilot-content">
                    <div class="empty-state">
                        <i class="fas fa-robot"></i>
                        <p>Start typing to see AI suggestions</p>
                    </div>
                </div>
            `;
        }
    }

    initializeRightPanel() {
        const panel = document.getElementById('right-panel');
        if (!panel) return;

        // Right panel is hidden by default
        panel.classList.add('hidden');
    }

    // Bottom panel management
    switchBottomPanel(panelName) {
        this.activeBottomPanel = panelName;

        // Update tab UI
        document.querySelectorAll('.panel-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.panel === panelName);
        });

        // Update panel content visibility
        document.querySelectorAll('.bottom-panel-content').forEach(content => {
            content.classList.toggle('active', content.id === `${panelName}-panel`);
        });

        // Load panel content if needed
        this.loadPanelContent(panelName);

        console.log(`Switched to ${panelName} panel`);
    }

    loadPanelContent(panelName) {
        switch (panelName) {
            case 'terminal':
                this.loadTerminalContent();
                break;
            case 'output':
                this.loadOutputContent();
                break;
            case 'problems':
                this.loadProblemsContent();
                break;
            case 'debug':
                this.loadDebugContent();
                break;
            case 'copilot':
                this.loadCopilotContent();
                break;
        }
    }

    loadTerminalContent() {
        if (this.ide.terminal) {
            this.ide.terminal.focus();
        }
    }

    loadOutputContent() {
        // Output content is already loaded
    }

    loadProblemsContent() {
        // Refresh problems if needed
    }

    loadDebugContent() {
        // Debug content is already loaded
    }

    loadCopilotContent() {
        // Copilot content is already loaded
    }

    // Right panel management
    toggleRightPanel() {
        this.rightPanelVisible = !this.rightPanelVisible;
        const panel = document.getElementById('right-panel');
        if (panel) {
            panel.classList.toggle('hidden', !this.rightPanelVisible);
        }
    }

    // Panel actions
    clearOutput() {
        const outputText = document.getElementById('output-text');
        if (outputText) {
            outputText.innerHTML = '';
        }
    }

    saveOutput() {
        const outputText = document.getElementById('output-text');
        if (outputText) {
            const content = outputText.innerText;
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `output-${Date.now()}.txt`;
            a.click();
        }
    }

    refreshProblems() {
        console.log('Refreshing problems...');
    }

    clearProblems() {
        const problemsList = document.getElementById('problems-list');
        if (problemsList) {
            problemsList.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle"></i><p>No problems detected</p></div>';
        }
    }

    startDebugging() {
        console.log('Starting debugger...');
    }

    stopDebugging() {
        console.log('Stopping debugger...');
    }

    clearDebug() {
        const debugText = document.getElementById('debug-text');
        if (debugText) {
            debugText.innerHTML = '';
        }
    }

    refreshCopilot() {
        console.log('Refreshing copilot suggestions...');
    }

    clearCopilot() {
        const copilotContent = document.getElementById('copilot-content');
        if (copilotContent) {
            copilotContent.innerHTML = '<div class="empty-state"><i class="fas fa-robot"></i><p>Start typing to see AI suggestions</p></div>';
        }
    }

    // Panel resize
    startResize(e) {
        e.preventDefault();
        const panel = e.target.closest('.panel');
        const startY = e.clientY;
        const startHeight = panel.offsetHeight;

        const onMouseMove = (e) => {
            const deltaY = startY - e.clientY;
            const newHeight = Math.max(100, Math.min(600, startHeight + deltaY));
            panel.style.height = `${newHeight}px`;
            this.panelHeights.set(panel.id, newHeight);
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    // Add output message
    addOutput(message, type = 'info') {
        const outputText = document.getElementById('output-text');
        if (outputText) {
            const line = document.createElement('div');
            line.className = `output-line ${type}`;
            line.innerHTML = `
                <span class="timestamp">[${new Date().toLocaleTimeString()}]</span>
                <span class="message">${message}</span>
            `;
            outputText.appendChild(line);
            outputText.scrollTop = outputText.scrollHeight;
        }
    }

    // Add problem
    addProblem(file, line, message, severity = 'error') {
        const problemsList = document.getElementById('problems-list');
        if (problemsList) {
            const emptyState = problemsList.querySelector('.empty-state');
            if (emptyState) emptyState.remove();

            const problem = document.createElement('div');
            problem.className = `problem-item ${severity}`;
            problem.innerHTML = `
                <i class="fas fa-${severity === 'error' ? 'times-circle' : 'exclamation-triangle'}"></i>
                <div class="problem-details">
                    <div class="problem-message">${message}</div>
                    <div class="problem-location">${file}:${line}</div>
                </div>
            `;
            problemsList.appendChild(problem);
        }
    }

    // Add debug message
    addDebugMessage(message, type = 'log') {
        const debugText = document.getElementById('debug-text');
        if (debugText) {
            const line = document.createElement('div');
            line.className = `debug-line ${type}`;
            line.innerHTML = `
                <span class="timestamp">[${new Date().toLocaleTimeString()}]</span>
                <span class="message">${message}</span>
            `;
            debugText.appendChild(line);
            debugText.scrollTop = debugText.scrollHeight;
        }
    }

    // Add copilot suggestion
    addCopilotSuggestion(suggestion) {
        const copilotContent = document.getElementById('copilot-content');
        if (copilotContent) {
            const emptyState = copilotContent.querySelector('.empty-state');
            if (emptyState) emptyState.remove();

            const suggestionEl = document.createElement('div');
            suggestionEl.className = 'copilot-suggestion';
            suggestionEl.innerHTML = `
                <div class="suggestion-header">
                    <i class="fas fa-lightbulb"></i>
                    <span>${suggestion.title}</span>
                </div>
                <div class="suggestion-content">
                    <pre><code>${suggestion.code}</code></pre>
                </div>
                <div class="suggestion-actions">
                    <button class="btn btn-sm btn-primary" onclick="ide.panels.applySuggestion('${suggestion.id}')">
                        <i class="fas fa-check"></i> Apply
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="ide.panels.dismissSuggestion('${suggestion.id}')">
                        <i class="fas fa-times"></i> Dismiss
                    </button>
                </div>
            `;
            copilotContent.appendChild(suggestionEl);
        }
    }

    applySuggestion(id) {
        console.log(`Applying suggestion: ${id}`);
    }

    dismissSuggestion(id) {
        console.log(`Dismissing suggestion: ${id}`);
    }
}

window.Panels = Panels;
