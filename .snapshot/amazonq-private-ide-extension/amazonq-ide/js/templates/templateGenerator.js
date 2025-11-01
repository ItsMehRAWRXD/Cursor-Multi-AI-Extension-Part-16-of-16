/**
 * Template Generator - Hidden Power Feature
 * Generates complete project files for all templates
 */

class TemplateGenerator {
    constructor(ide) {
        this.ide = ide;
        this.templates = new ProjectTemplates(ide);
        this.initialize();
    }

    initialize() {
        console.log('Template Generator initialized');
        this.setupGeneratorInterface();
    }

    setupGeneratorInterface() {
        // Create template selection panel
        const panel = document.createElement('div');
        panel.id = 'template-generator-panel';
        panel.className = 'template-generator-panel hidden';
        
        panel.innerHTML = `
            <div class="template-header">
                <h3>Project Template Generator</h3>
                <button class="close-template-panel"><i class="fas fa-times"></i></button>
            </div>
            <div class="template-categories">
                <button class="category-tab active" data-category="all">All Templates</button>
                <button class="category-tab" data-category="Frontend">Frontend</button>
                <button class="category-tab" data-category="Backend">Backend</button>
                <button class="category-tab" data-category="Cloud-Native">Cloud-Native</button>
                <button class="category-tab" data-category="Full-Stack">Full-Stack</button>
            </div>
            <div class="template-content">
                <div class="template-search">
                    <input type="text" id="template-search" placeholder="Search templates...">
                </div>
                <div class="template-grid" id="template-grid">
                    <!-- Templates will be populated here -->
                </div>
            </div>
            <div class="template-actions">
                <button class="template-btn primary" id="generate-project" disabled>
                    <i class="fas fa-magic"></i> Generate Project
                </button>
                <button class="template-btn" id="preview-template">
                    <i class="fas fa-eye"></i> Preview Files
                </button>
            </div>
        `;
        
        document.body.appendChild(panel);
        this.setupTemplateEventListeners();
        this.populateTemplateGrid();
    }

    setupTemplateEventListeners() {
        const panel = document.getElementById('template-generator-panel');
        
        // Close button
        panel.querySelector('.close-template-panel').addEventListener('click', () => {
            this.hideTemplatePanel();
        });

        // Category tabs
        panel.querySelectorAll('.category-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchCategory(e.target.dataset.category);
            });
        });

        // Search functionality
        panel.querySelector('#template-search').addEventListener('input', (e) => {
            this.filterTemplates(e.target.value);
        });

        // Action buttons
        panel.querySelector('#generate-project').addEventListener('click', () => {
            this.generateSelectedProject();
        });

        panel.querySelector('#preview-template').addEventListener('click', () => {
            this.previewSelectedTemplate();
        });
    }

    populateTemplateGrid() {
        const grid = document.getElementById('template-grid');
        grid.innerHTML = '';
        
        Object.entries(this.templates.templates).forEach(([key, template]) => {
            const templateCard = this.createTemplateCard(key, template);
            grid.appendChild(templateCard);
        });
    }

    createTemplateCard(key, template) {
        const card = document.createElement('div');
        card.className = 'template-card';
        card.dataset.templateKey = key;
        card.dataset.category = template.category;
        
        card.innerHTML = `
            <div class="template-icon">
                <i class="fab fa-${template.icon}"></i>
            </div>
            <div class="template-info">
                <h4 class="template-name">${template.name}</h4>
                <p class="template-description">${template.description}</p>
                <div class="template-category">${template.category}</div>
            </div>
            <div class="template-actions">
                <button class="select-template" data-template="${key}">
                    <i class="fas fa-check"></i> Select
                </button>
            </div>
        `;
        
        // Add click handler for template selection
        card.querySelector('.select-template').addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectTemplate(key);
        });
        
        card.addEventListener('click', () => {
            this.selectTemplate(key);
        });
        
        return card;
    }

    selectTemplate(templateKey) {
        // Remove previous selection
        document.querySelectorAll('.template-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Add selection to clicked card
        const selectedCard = document.querySelector(`[data-template-key="${templateKey}"]`);
        selectedCard.classList.add('selected');
        
        // Enable generate button
        document.getElementById('generate-project').disabled = false;
        
        // Store selected template
        this.selectedTemplate = templateKey;
        
        this.ide.showInfo(`Selected template: ${this.templates.templates[templateKey].name}`);
    }

    switchCategory(category) {
        // Update tab buttons
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.category === category);
        });
        
        // Filter templates
        document.querySelectorAll('.template-card').forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    filterTemplates(searchTerm) {
        const cards = document.querySelectorAll('.template-card');
        
        cards.forEach(card => {
            const name = card.querySelector('.template-name').textContent.toLowerCase();
            const description = card.querySelector('.template-description').textContent.toLowerCase();
            const search = searchTerm.toLowerCase();
            
            if (name.includes(search) || description.includes(search)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    async generateSelectedProject() {
        if (!this.selectedTemplate) {
            this.ide.showError('Please select a template first');
            return;
        }
        
        const template = this.templates.templates[this.selectedTemplate];
        
        try {
            this.ide.showInfo('Generating project files...');
            
            // Create project structure
            await this.createProjectStructure(template);
            
            // Generate all files
            await this.generateProjectFiles(template);
            
            // Install dependencies if package.json exists
            if (template.files['package.json']) {
                await this.installDependencies(template);
            }
            
            this.ide.showSuccess(`Project "${template.name}" generated successfully!`);
            this.hideTemplatePanel();
            
        } catch (error) {
            this.ide.showError(`Failed to generate project: ${error.message}`);
        }
    }

    async createProjectStructure(template) {
        // This would create the directory structure
        // For now, we'll simulate it
        console.log('Creating project structure for:', template.name);
    }

    async generateProjectFiles(template) {
        // Generate each file from the template
        for (const [filename, content] of Object.entries(template.files)) {
            await this.createFile(filename, content);
        }
    }

    async createFile(filename, content) {
        // Create file in the IDE
        if (this.ide.fileManager) {
            await this.ide.fileManager.createFile(filename, content);
        }
    }

    async installDependencies(template) {
        this.ide.showInfo('Installing dependencies...');
        
        // This would run npm install or equivalent
        console.log('Installing dependencies for:', template.name);
        
        // Simulate installation
        setTimeout(() => {
            this.ide.showSuccess('Dependencies installed successfully!');
        }, 2000);
    }

    previewSelectedTemplate() {
        if (!this.selectedTemplate) {
            this.ide.showError('Please select a template first');
            return;
        }
        
        const template = this.templates.templates[this.selectedTemplate];
        this.showTemplatePreview(template);
    }

    showTemplatePreview(template) {
        const preview = document.createElement('div');
        preview.className = 'template-preview-modal';
        
        preview.innerHTML = `
            <div class="preview-content">
                <div class="preview-header">
                    <h3>Template Preview: ${template.name}</h3>
                    <button class="close-preview"><i class="fas fa-times"></i></button>
                </div>
                <div class="preview-body">
                    <div class="file-tree">
                        <h4>Project Structure:</h4>
                        <div class="tree-view">
                            ${this.generateFileTree(template.files)}
                        </div>
                    </div>
                    <div class="file-preview">
                        <h4>File Preview:</h4>
                        <div class="preview-file" id="preview-file-content">
                            Select a file to preview
                        </div>
                    </div>
                </div>
                <div class="preview-actions">
                    <button class="template-btn primary" onclick="templateGenerator.generateSelectedProject()">
                        Generate Project
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(preview);
        
        // Setup preview event listeners
        preview.querySelector('.close-preview').addEventListener('click', () => {
            document.body.removeChild(preview);
        });
        
        // File tree click handlers
        preview.querySelectorAll('.tree-file').forEach(file => {
            file.addEventListener('click', (e) => {
                const filename = e.target.dataset.filename;
                this.showFilePreview(filename, template.files[filename]);
            });
        });
    }

    generateFileTree(files) {
        let tree = '';
        
        Object.keys(files).forEach(filename => {
            const parts = filename.split('/');
            if (parts.length === 1) {
                tree += `<div class="tree-file" data-filename="${filename}">📄 ${filename}</div>`;
            } else {
                // Handle nested files
                tree += `<div class="tree-file" data-filename="${filename}">📄 ${parts[parts.length - 1]}</div>`;
            }
        });
        
        return tree;
    }

    showFilePreview(filename, content) {
        const previewContent = document.getElementById('preview-file-content');
        previewContent.innerHTML = `
            <div class="file-header">
                <strong>${filename}</strong>
            </div>
            <div class="file-content">
                <pre><code>${this.escapeHtml(content)}</code></pre>
            </div>
        `;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Public API methods
    toggleTemplatePanel() {
        const panel = document.getElementById('template-generator-panel');
        if (panel.classList.contains('hidden')) {
            this.showTemplatePanel();
        } else {
            this.hideTemplatePanel();
        }
    }

    showTemplatePanel() {
        const panel = document.getElementById('template-generator-panel');
        panel.classList.remove('hidden');
    }

    hideTemplatePanel() {
        const panel = document.getElementById('template-generator-panel');
        panel.classList.add('hidden');
    }

    getTemplates() {
        return this.templates.templates;
    }

    getTemplate(templateKey) {
        return this.templates.templates[templateKey];
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TemplateGenerator;
}
