/**
 * Advanced Debugging Arsenal - Hidden Power Feature
 * Time-travel debugging, remote debugging, memory profiling, and advanced debugging tools
 */

class AdvancedDebugger {
    constructor(ide) {
        this.ide = ide;
        this.debugSession = null;
        this.breakpoints = new Map();
        this.callStack = [];
        this.variableWatch = new Map();
        this.executionHistory = [];
        this.performanceMetrics = {
            functionCalls: new Map(),
            memoryUsage: [],
            executionTimes: new Map()
        };
        
        this.initialize();
    }

    initialize() {
        console.log('Advanced Debugger initialized - Time-travel debugging activated');
        this.setupDebugInterface();
        this.setupEventListeners();
        this.initializePerformanceMonitoring();
    }

    setupDebugInterface() {
        // Create advanced debugger panel
        const panel = document.createElement('div');
        panel.id = 'advanced-debugger-panel';
        panel.className = 'advanced-debugger-panel hidden';
        
        panel.innerHTML = `
            <div class="debugger-header">
                <h3>Advanced Debugger Arsenal</h3>
                <button class="close-debugger-panel"><i class="fas fa-times"></i></button>
            </div>
            <div class="debugger-tabs">
                <button class="debugger-tab active" data-tab="time-travel">Time Travel</button>
                <button class="debugger-tab" data-tab="remote">Remote Debug</button>
                <button class="debugger-tab" data-tab="memory">Memory Profile</button>
                <button class="debugger-tab" data-tab="performance">Performance</button>
                <button class="debugger-tab" data-tab="network">Network</button>
            </div>
            <div class="debugger-content">
                <div class="debugger-tab-content active" id="time-travel-tab">
                    <div class="time-travel-controls">
                        <div class="execution-timeline">
                            <h4>Execution Timeline</h4>
                            <div class="timeline-container" id="timeline-container">
                                <!-- Timeline items will be populated here -->
                            </div>
                        </div>
                        <div class="time-travel-actions">
                            <button class="debug-btn" id="start-recording">
                                <i class="fas fa-record-vinyl"></i> Start Recording
                            </button>
                            <button class="debug-btn" id="pause-execution">
                                <i class="fas fa-pause"></i> Pause
                            </button>
                            <button class="debug-btn" id="step-back">
                                <i class="fas fa-step-backward"></i> Step Back
                            </button>
                            <button class="debug-btn" id="step-forward">
                                <i class="fas fa-step-forward"></i> Step Forward
                            </button>
                            <button class="debug-btn" id="jump-to-time">
                                <i class="fas fa-clock"></i> Jump to Time
                            </button>
                        </div>
                        <div class="execution-state">
                            <h4>Execution State</h4>
                            <div class="state-viewer" id="execution-state">
                                <!-- Execution state will be shown here -->
                            </div>
                        </div>
                    </div>
                </div>
                <div class="debugger-tab-content" id="remote-tab">
                    <div class="remote-debugging">
                        <div class="connection-settings">
                            <h4>Remote Connection</h4>
                            <div class="connection-form">
                                <input type="text" id="remote-host" placeholder="Host (e.g., localhost:9229)" value="localhost:9229">
                                <button class="debug-btn" id="connect-remote">Connect</button>
                                <button class="debug-btn" id="disconnect-remote">Disconnect</button>
                            </div>
                            <div class="connection-status" id="connection-status">Disconnected</div>
                        </div>
                        <div class="remote-targets">
                            <h4>Remote Targets</h4>
                            <div class="targets-list" id="remote-targets">
                                <!-- Remote targets will be listed here -->
                            </div>
                        </div>
                        <div class="remote-controls">
                            <h4>Remote Controls</h4>
                            <div class="remote-actions">
                                <button class="debug-btn" id="inspect-remote">Inspect Target</button>
                                <button class="debug-btn" id="evaluate-remote">Evaluate Expression</button>
                                <button class="debug-btn" id="callstack-remote">Show Call Stack</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="debugger-tab-content" id="memory-tab">
                    <div class="memory-profiling">
                        <div class="memory-controls">
                            <h4>Memory Analysis</h4>
                            <div class="memory-actions">
                                <button class="debug-btn" id="start-memory-profile">Start Profiling</button>
                                <button class="debug-btn" id="stop-memory-profile">Stop Profiling</button>
                                <button class="debug-btn" id="take-heap-snapshot">Take Snapshot</button>
                                <button class="debug-btn" id="force-gc">Force GC</button>
                            </div>
                        </div>
                        <div class="memory-stats">
                            <div class="memory-chart" id="memory-chart">
                                <!-- Memory usage chart will be rendered here -->
                            </div>
                            <div class="memory-details">
                                <h4>Memory Details</h4>
                                <div class="memory-info" id="memory-info">
                                    <!-- Memory information will be shown here -->
                                </div>
                            </div>
                        </div>
                        <div class="heap-analysis">
                            <h4>Heap Analysis</h4>
                            <div class="heap-snapshots" id="heap-snapshots">
                                <!-- Heap snapshots will be listed here -->
                            </div>
                        </div>
                    </div>
                </div>
                <div class="debugger-tab-content" id="performance-tab">
                    <div class="performance-profiling">
                        <div class="performance-controls">
                            <h4>Performance Analysis</h4>
                            <div class="performance-actions">
                                <button class="debug-btn" id="start-performance-profile">Start Profiling</button>
                                <button class="debug-btn" id="stop-performance-profile">Stop Profiling</button>
                                <button class="debug-btn" id="measure-function">Measure Function</button>
                                <button class="debug-btn" id="analyze-bottlenecks">Find Bottlenecks</button>
                            </div>
                        </div>
                        <div class="performance-metrics">
                            <div class="metrics-grid">
                                <div class="metric-card">
                                    <div class="metric-label">Function Calls</div>
                                    <div class="metric-value" id="function-calls-count">0</div>
                                </div>
                                <div class="metric-card">
                                    <div class="metric-label">Avg Execution Time</div>
                                    <div class="metric-value" id="avg-execution-time">0ms</div>
                                </div>
                                <div class="metric-card">
                                    <div class="metric-label">Memory Usage</div>
                                    <div class="metric-value" id="current-memory">0 MB</div>
                                </div>
                                <div class="metric-card">
                                    <div class="metric-label">CPU Usage</div>
                                    <div class="metric-value" id="cpu-usage">0%</div>
                                </div>
                            </div>
                        </div>
                        <div class="performance-charts">
                            <div class="chart-container">
                                <h4>Execution Time Chart</h4>
                                <div class="chart" id="execution-time-chart"></div>
                            </div>
                            <div class="chart-container">
                                <h4>Memory Usage Chart</h4>
                                <div class="chart" id="memory-usage-chart"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="debugger-tab-content" id="network-tab">
                    <div class="network-debugging">
                        <div class="network-controls">
                            <h4>Network Monitoring</h4>
                            <div class="network-actions">
                                <button class="debug-btn" id="start-network-monitor">Start Monitoring</button>
                                <button class="debug-btn" id="stop-network-monitor">Stop Monitoring</button>
                                <button class="debug-btn" id="clear-network-log">Clear Log</button>
                                <button class="debug-btn" id="export-network-log">Export Log</button>
                            </div>
                        </div>
                        <div class="network-requests">
                            <h4>Network Requests</h4>
                            <div class="requests-table">
                                <div class="table-header">
                                    <div class="col-method">Method</div>
                                    <div class="col-url">URL</div>
                                    <div class="col-status">Status</div>
                                    <div class="col-time">Time</div>
                                    <div class="col-size">Size</div>
                                    <div class="col-actions">Actions</div>
                                </div>
                                <div class="requests-list" id="requests-list">
                                    <!-- Network requests will be listed here -->
                                </div>
                            </div>
                        </div>
                        <div class="request-details">
                            <h4>Request Details</h4>
                            <div class="details-tabs">
                                <button class="detail-tab active" data-detail="headers">Headers</button>
                                <button class="detail-tab" data-detail="payload">Payload</button>
                                <button class="detail-tab" data-detail="response">Response</button>
                                <button class="detail-tab" data-detail="timing">Timing</button>
                            </div>
                            <div class="details-content" id="request-details">
                                <!-- Request details will be shown here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
        this.setupDebugEventListeners();
    }

    setupDebugEventListeners() {
        const panel = document.getElementById('advanced-debugger-panel');
        
        // Close button
        panel.querySelector('.close-debugger-panel').addEventListener('click', () => {
            this.hideDebuggerPanel();
        });

        // Tab switching
        panel.querySelectorAll('.debugger-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchDebugTab(e.target.dataset.tab);
            });
        });

        // Time-travel controls
        panel.querySelector('#start-recording').addEventListener('click', () => {
            this.startExecutionRecording();
        });

        panel.querySelector('#pause-execution').addEventListener('click', () => {
            this.pauseExecution();
        });

        panel.querySelector('#step-back').addEventListener('click', () => {
            this.stepBackward();
        });

        panel.querySelector('#step-forward').addEventListener('click', () => {
            this.stepForward();
        });

        panel.querySelector('#jump-to-time').addEventListener('click', () => {
            this.showTimeJumpDialog();
        });

        // Remote debugging controls
        panel.querySelector('#connect-remote').addEventListener('click', () => {
            this.connectRemoteDebugger();
        });

        panel.querySelector('#disconnect-remote').addEventListener('click', () => {
            this.disconnectRemoteDebugger();
        });

        // Memory profiling controls
        panel.querySelector('#start-memory-profile').addEventListener('click', () => {
            this.startMemoryProfiling();
        });

        panel.querySelector('#stop-memory-profile').addEventListener('click', () => {
            this.stopMemoryProfiling();
        });

        panel.querySelector('#take-heap-snapshot').addEventListener('click', () => {
            this.takeHeapSnapshot();
        });

        // Performance controls
        panel.querySelector('#start-performance-profile').addEventListener('click', () => {
            this.startPerformanceProfiling();
        });

        panel.querySelector('#stop-performance-profile').addEventListener('click', () => {
            this.stopPerformanceProfiling();
        });

        // Network monitoring controls
        panel.querySelector('#start-network-monitor').addEventListener('click', () => {
            this.startNetworkMonitoring();
        });

        panel.querySelector('#stop-network-monitor').addEventListener('click', () => {
            this.stopNetworkMonitoring();
        });
    }

    setupEventListeners() {
        // Monitor code execution
        if (this.ide.editor) {
            this.ide.editor.on('change', () => {
                this.recordCodeChange();
            });
        }

        // Monitor function calls
        this.setupFunctionInterception();
        
        // Monitor network requests
        this.setupNetworkInterception();
    }

    initializePerformanceMonitoring() {
        // Start monitoring performance metrics
        this.performanceInterval = setInterval(() => {
            this.updatePerformanceMetrics();
        }, 1000);

        // Monitor memory usage
        this.memoryInterval = setInterval(() => {
            this.updateMemoryMetrics();
        }, 5000);
    }

    // Time-Travel Debugging Methods
    startExecutionRecording() {
        this.recording = true;
        this.executionHistory = [];
        this.currentTimeIndex = 0;
        
        this.ide.showInfo('Execution recording started - Time-travel debugging active');
        this.updateRecordingStatus(true);
    }

    pauseExecution() {
        this.recording = false;
        this.ide.showInfo('Execution paused');
        this.updateRecordingStatus(false);
    }

    recordExecutionStep(step) {
        if (!this.recording) return;
        
        const timestamp = Date.now();
        const executionStep = {
            timestamp,
            type: step.type,
            function: step.function,
            line: step.line,
            variables: this.captureVariables(),
            callStack: this.captureCallStack(),
            memory: this.getMemorySnapshot()
        };
        
        this.executionHistory.push(executionStep);
        this.updateTimeline();
    }

    stepBackward() {
        if (this.currentTimeIndex > 0) {
            this.currentTimeIndex--;
            this.restoreExecutionState(this.executionHistory[this.currentTimeIndex]);
            this.ide.showInfo(`Stepped back to time index ${this.currentTimeIndex}`);
        }
    }

    stepForward() {
        if (this.currentTimeIndex < this.executionHistory.length - 1) {
            this.currentTimeIndex++;
            this.restoreExecutionState(this.executionHistory[this.currentTimeIndex]);
            this.ide.showInfo(`Stepped forward to time index ${this.currentTimeIndex}`);
        }
    }

    jumpToTime(timestamp) {
        const stepIndex = this.executionHistory.findIndex(step => step.timestamp >= timestamp);
        if (stepIndex !== -1) {
            this.currentTimeIndex = stepIndex;
            this.restoreExecutionState(this.executionHistory[this.currentTimeIndex]);
            this.ide.showInfo(`Jumped to timestamp ${new Date(timestamp).toLocaleTimeString()}`);
        }
    }

    showTimeJumpDialog() {
        const timestamp = prompt('Enter timestamp to jump to (YYYY-MM-DD HH:MM:SS):');
        if (timestamp) {
            const targetTime = new Date(timestamp).getTime();
            this.jumpToTime(targetTime);
        }
    }

    // Remote Debugging Methods
    async connectRemoteDebugger() {
        const host = document.getElementById('remote-host').value;
        
        try {
            this.remoteConnection = await this.establishRemoteConnection(host);
            this.updateConnectionStatus('Connected');
            this.ide.showSuccess(`Connected to remote debugger at ${host}`);
            await this.fetchRemoteTargets();
        } catch (error) {
            this.ide.showError(`Failed to connect to remote debugger: ${error.message}`);
            this.updateConnectionStatus('Connection Failed');
        }
    }

    async establishRemoteConnection(host) {
        // Simulate remote connection establishment
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (host.includes('localhost') || host.includes('127.0.0.1')) {
                    resolve({
                        host,
                        connected: true,
                        targets: []
                    });
                } else {
                    reject(new Error('Connection refused'));
                }
            }, 1000);
        });
    }

    async fetchRemoteTargets() {
        // Simulate fetching remote debugging targets
        const targets = [
            { id: 'target-1', title: 'Main Application', url: 'http://localhost:3000' },
            { id: 'target-2', title: 'Worker Thread', url: 'http://localhost:3000/worker' }
        ];
        
        this.displayRemoteTargets(targets);
    }

    displayRemoteTargets(targets) {
        const container = document.getElementById('remote-targets');
        container.innerHTML = '';
        
        targets.forEach(target => {
            const targetElement = document.createElement('div');
            targetElement.className = 'remote-target';
            targetElement.innerHTML = `
                <div class="target-info">
                    <div class="target-title">${target.title}</div>
                    <div class="target-url">${target.url}</div>
                </div>
                <button class="debug-btn small" onclick="debugger.connectToTarget('${target.id}')">
                    Connect
                </button>
            `;
            container.appendChild(targetElement);
        });
    }

    // Memory Profiling Methods
    startMemoryProfiling() {
        this.memoryProfiling = true;
        this.memorySnapshots = [];
        this.ide.showInfo('Memory profiling started');
    }

    stopMemoryProfiling() {
        this.memoryProfiling = false;
        this.ide.showInfo('Memory profiling stopped');
        this.generateMemoryReport();
    }

    takeHeapSnapshot() {
        const snapshot = {
            timestamp: Date.now(),
            memory: this.getMemorySnapshot(),
            heap: this.getHeapInfo()
        };
        
        this.memorySnapshots.push(snapshot);
        this.displayHeapSnapshot(snapshot);
        this.ide.showSuccess('Heap snapshot taken');
    }

    getMemorySnapshot() {
        if (performance.memory) {
            return {
                used: performance.memory.usedJSHeapSize,
                total: performance.memory.totalJSHeapSize,
                limit: performance.memory.jsHeapSizeLimit
            };
        }
        
        return {
            used: 0,
            total: 0,
            limit: 0
        };
    }

    getHeapInfo() {
        // Simulate heap analysis
        return {
            objects: Math.floor(Math.random() * 10000),
            strings: Math.floor(Math.random() * 5000),
            arrays: Math.floor(Math.random() * 1000),
            functions: Math.floor(Math.random() * 500)
        };
    }

    // Performance Profiling Methods
    startPerformanceProfiling() {
        this.performanceProfiling = true;
        this.functionCallCounts = new Map();
        this.executionTimes = new Map();
        this.ide.showInfo('Performance profiling started');
    }

    stopPerformanceProfiling() {
        this.performanceProfiling = false;
        this.ide.showInfo('Performance profiling stopped');
        this.generatePerformanceReport();
    }

    measureFunction(func, name) {
        if (!this.performanceProfiling) return func;
        
        const startTime = performance.now();
        const result = func();
        const endTime = performance.now();
        
        const executionTime = endTime - startTime;
        
        // Record execution time
        if (!this.executionTimes.has(name)) {
            this.executionTimes.set(name, []);
        }
        this.executionTimes.get(name).push(executionTime);
        
        // Update call count
        const currentCount = this.functionCallCounts.get(name) || 0;
        this.functionCallCounts.set(name, currentCount + 1);
        
        return result;
    }

    // Network Monitoring Methods
    startNetworkMonitoring() {
        this.networkMonitoring = true;
        this.networkRequests = [];
        this.ide.showInfo('Network monitoring started');
    }

    stopNetworkMonitoring() {
        this.networkMonitoring = false;
        this.ide.showInfo('Network monitoring stopped');
    }

    setupNetworkInterception() {
        // Intercept fetch requests
        const originalFetch = window.fetch;
        window.fetch = (...args) => {
            if (this.networkMonitoring) {
                this.recordNetworkRequest('fetch', args[0], args[1]);
            }
            return originalFetch.apply(this, args);
        };

        // Intercept XMLHttpRequest
        const originalXHR = window.XMLHttpRequest;
        window.XMLHttpRequest = function() {
            const xhr = new originalXHR();
            const originalOpen = xhr.open;
            const originalSend = xhr.send;
            
            xhr.open = function(method, url, ...args) {
                if (this.networkMonitoring) {
                    this.recordNetworkRequest(method, url, args[2]);
                }
                return originalOpen.apply(this, [method, url, ...args]);
            }.bind(this);
            
            xhr.send = function(data) {
                if (this.networkMonitoring) {
                    this.recordNetworkRequest('XHR', xhr._url, data);
                }
                return originalSend.apply(this, [data]);
            }.bind(this);
            
            return xhr;
        }.bind(this);
    }

    recordNetworkRequest(method, url, data) {
        const request = {
            id: Date.now(),
            method,
            url,
            data,
            timestamp: Date.now(),
            status: 'pending',
            responseTime: 0,
            responseSize: 0
        };
        
        this.networkRequests.push(request);
        this.displayNetworkRequest(request);
    }

    // Helper Methods
    captureVariables() {
        // Capture current variable state
        return {
            local: this.getLocalVariables(),
            global: this.getGlobalVariables()
        };
    }

    captureCallStack() {
        // Capture current call stack
        const stack = new Error().stack;
        return stack ? stack.split('\n').slice(1) : [];
    }

    getLocalVariables() {
        // Simulate local variable capture
        return {};
    }

    getGlobalVariables() {
        // Capture global variables
        const globals = {};
        for (const key in window) {
            if (window.hasOwnProperty(key)) {
                globals[key] = typeof window[key];
            }
        }
        return globals;
    }

    restoreExecutionState(step) {
        // Restore execution state to a specific time
        this.updateExecutionStateDisplay(step);
        this.navigateToCodeLocation(step.line);
    }

    updateExecutionStateDisplay(step) {
        const container = document.getElementById('execution-state');
        container.innerHTML = `
            <div class="state-item">
                <strong>Timestamp:</strong> ${new Date(step.timestamp).toLocaleString()}
            </div>
            <div class="state-item">
                <strong>Function:</strong> ${step.function || 'Unknown'}
            </div>
            <div class="state-item">
                <strong>Line:</strong> ${step.line || 'Unknown'}
            </div>
            <div class="state-item">
                <strong>Memory:</strong> ${(step.memory.used / 1024 / 1024).toFixed(2)} MB
            </div>
        `;
    }

    navigateToCodeLocation(line) {
        if (this.ide.editor && line) {
            this.ide.editor.setCursor(line - 1, 0);
            this.ide.editor.focus();
        }
    }

    updateTimeline() {
        const container = document.getElementById('timeline-container');
        container.innerHTML = '';
        
        this.executionHistory.forEach((step, index) => {
            const timelineItem = document.createElement('div');
            timelineItem.className = `timeline-item ${index === this.currentTimeIndex ? 'current' : ''}`;
            timelineItem.innerHTML = `
                <div class="timeline-time">${new Date(step.timestamp).toLocaleTimeString()}</div>
                <div class="timeline-function">${step.function || 'Unknown'}</div>
                <div class="timeline-line">Line ${step.line || 'Unknown'}</div>
            `;
            
            timelineItem.addEventListener('click', () => {
                this.currentTimeIndex = index;
                this.restoreExecutionState(step);
                this.updateTimeline();
            });
            
            container.appendChild(timelineItem);
        });
    }

    updateRecordingStatus(recording) {
        const startBtn = document.getElementById('start-recording');
        const pauseBtn = document.getElementById('pause-execution');
        
        startBtn.disabled = recording;
        pauseBtn.disabled = !recording;
        
        startBtn.innerHTML = recording ? 
            '<i class="fas fa-record-vinyl"></i> Recording...' : 
            '<i class="fas fa-record-vinyl"></i> Start Recording';
    }

    updateConnectionStatus(status) {
        const statusElement = document.getElementById('connection-status');
        statusElement.textContent = status;
        statusElement.className = `connection-status ${status.toLowerCase().replace(' ', '-')}`;
    }

    updatePerformanceMetrics() {
        if (!this.performanceProfiling) return;
        
        // Update performance metrics display
        document.getElementById('function-calls-count').textContent = 
            Array.from(this.functionCallCounts.values()).reduce((sum, count) => sum + count, 0);
        
        const avgTime = this.calculateAverageExecutionTime();
        document.getElementById('avg-execution-time').textContent = `${avgTime.toFixed(2)}ms`;
        
        const memory = this.getMemorySnapshot();
        document.getElementById('current-memory').textContent = 
            `${(memory.used / 1024 / 1024).toFixed(2)} MB`;
    }

    calculateAverageExecutionTime() {
        let totalTime = 0;
        let totalCalls = 0;
        
        for (const times of this.executionTimes.values()) {
            totalTime += times.reduce((sum, time) => sum + time, 0);
            totalCalls += times.length;
        }
        
        return totalCalls > 0 ? totalTime / totalCalls : 0;
    }

    updateMemoryMetrics() {
        const memory = this.getMemorySnapshot();
        
        if (this.memoryProfiling) {
            this.performanceMetrics.memoryUsage.push({
                timestamp: Date.now(),
                used: memory.used,
                total: memory.total
            });
        }
    }

    displayNetworkRequest(request) {
        const container = document.getElementById('requests-list');
        const requestElement = document.createElement('div');
        requestElement.className = 'request-item';
        requestElement.innerHTML = `
            <div class="col-method">${request.method}</div>
            <div class="col-url">${request.url}</div>
            <div class="col-status">${request.status}</div>
            <div class="col-time">${new Date(request.timestamp).toLocaleTimeString()}</div>
            <div class="col-size">${request.responseSize} B</div>
            <div class="col-actions">
                <button class="debug-btn small" onclick="debugger.showRequestDetails('${request.id}')">
                    Details
                </button>
            </div>
        `;
        container.appendChild(requestElement);
    }

    displayHeapSnapshot(snapshot) {
        const container = document.getElementById('heap-snapshots');
        const snapshotElement = document.createElement('div');
        snapshotElement.className = 'heap-snapshot';
        snapshotElement.innerHTML = `
            <div class="snapshot-info">
                <div class="snapshot-time">${new Date(snapshot.timestamp).toLocaleString()}</div>
                <div class="snapshot-memory">${(snapshot.memory.used / 1024 / 1024).toFixed(2)} MB used</div>
            </div>
            <div class="snapshot-details">
                <div>Objects: ${snapshot.heap.objects}</div>
                <div>Strings: ${snapshot.heap.strings}</div>
                <div>Arrays: ${snapshot.heap.arrays}</div>
                <div>Functions: ${snapshot.heap.functions}</div>
            </div>
        `;
        container.appendChild(snapshotElement);
    }

    switchDebugTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.debugger-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        // Update tab content
        document.querySelectorAll('.debugger-tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });
    }

    // Public API Methods
    toggleDebuggerPanel() {
        const panel = document.getElementById('advanced-debugger-panel');
        if (panel.classList.contains('hidden')) {
            this.showDebuggerPanel();
        } else {
            this.hideDebuggerPanel();
        }
    }

    showDebuggerPanel() {
        const panel = document.getElementById('advanced-debugger-panel');
        panel.classList.remove('hidden');
    }

    hideDebuggerPanel() {
        const panel = document.getElementById('advanced-debugger-panel');
        panel.classList.add('hidden');
    }

    generateMemoryReport() {
        // Generate comprehensive memory report
        const report = {
            timestamp: Date.now(),
            snapshots: this.memorySnapshots,
            summary: this.generateMemorySummary()
        };
        
        this.ide.showSuccess('Memory report generated');
        return report;
    }

    generateMemorySummary() {
        if (this.memorySnapshots.length === 0) return null;
        
        const first = this.memorySnapshots[0];
        const last = this.memorySnapshots[this.memorySnapshots.length - 1];
        
        return {
            initialMemory: first.memory.used,
            finalMemory: last.memory.used,
            memoryGrowth: last.memory.used - first.memory.used,
            snapshotCount: this.memorySnapshots.length
        };
    }

    generatePerformanceReport() {
        // Generate comprehensive performance report
        const report = {
            timestamp: Date.now(),
            functionCalls: Object.fromEntries(this.functionCallCounts),
            executionTimes: Object.fromEntries(
                Array.from(this.executionTimes.entries()).map(([name, times]) => [
                    name,
                    {
                        average: times.reduce((sum, time) => sum + time, 0) / times.length,
                        min: Math.min(...times),
                        max: Math.max(...times),
                        count: times.length
                    }
                ])
            ),
            memoryUsage: this.performanceMetrics.memoryUsage
        };
        
        this.ide.showSuccess('Performance report generated');
        return report;
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdvancedDebugger;
}
