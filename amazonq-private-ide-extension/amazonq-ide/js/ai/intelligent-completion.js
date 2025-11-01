class IntelligentCompletion {
    constructor(ide) {
        this.ide = ide;
        this.patterns = this.initializePatterns();
    }

    initializePatterns() {
        return {
            javascript: [
                { pattern: /console\./, completions: ['log', 'error', 'warn', 'info'] },
                { pattern: /Array\./, completions: ['isArray', 'from', 'of'] },
                { pattern: /Object\./, completions: ['keys', 'values', 'entries', 'assign'] },
                { pattern: /JSON\./, completions: ['parse', 'stringify'] }
            ],
            python: [
                { pattern: /print\(/, completions: ['f"', '"', "'"] },
                { pattern: /def /, completions: ['__init__', '__str__', '__repr__'] }
            ]
        };
    }

    async getCompletions(context) {
        const { code, language } = context;
        const patterns = this.patterns[language] || this.patterns.javascript;
        
        const completions = [];
        patterns.forEach(({ pattern, completions: items }) => {
            if (pattern.test(code)) {
                items.forEach(item => {
                    completions.push({
                        text: item,
                        type: 'completion',
                        relevance: 0.8
                    });
                });
            }
        });
        
        return completions;
    }
}
