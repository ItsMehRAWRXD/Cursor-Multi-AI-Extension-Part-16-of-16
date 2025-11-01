class SearchManager {
    constructor(ide) {
        this.ide = ide;
        this.searchResults = [];
        this.currentIndex = 0;
    }

    async searchInFiles(query, options = {}) {
        const { regex = false, caseSensitive = false, includePattern = '*', excludePattern = 'node_modules' } = options;

        const response = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, regex, caseSensitive, includePattern, excludePattern })
        });

        const results = await response.json();
        this.searchResults = results.matches || [];
        this.renderResults();
        return this.searchResults;
    }

    renderResults() {
        const container = document.getElementById('search-results');
        if (!container) return;

        if (this.searchResults.length === 0) {
            container.innerHTML = '<div class="no-results">No results found</div>';
            return;
        }

        container.innerHTML = `
            <div class="search-summary">${this.searchResults.length} results</div>
            ${this.searchResults.map((result, index) => `
                <div class="search-result" data-index="${index}">
                    <div class="result-file">${result.file}</div>
                    <div class="result-line">Line ${result.line}: ${result.text}</div>
                </div>
            `).join('')}
        `;

        container.querySelectorAll('.search-result').forEach(el => {
            el.addEventListener('click', () => {
                const index = parseInt(el.dataset.index);
                this.goToResult(index);
            });
        });
    }

    goToResult(index) {
        const result = this.searchResults[index];
        if (!result) return;

        this.ide.openFile(result.file);
        this.ide.goToLine(result.line);
        this.currentIndex = index;
    }

    findNext() {
        if (this.searchResults.length === 0) return;
        this.currentIndex = (this.currentIndex + 1) % this.searchResults.length;
        this.goToResult(this.currentIndex);
    }

    findPrevious() {
        if (this.searchResults.length === 0) return;
        this.currentIndex = (this.currentIndex - 1 + this.searchResults.length) % this.searchResults.length;
        this.goToResult(this.currentIndex);
    }

    async replaceInFiles(query, replacement, options = {}) {
        const response = await fetch('/api/replace', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, replacement, ...options })
        });

        const result = await response.json();
        this.ide.showSuccess(`Replaced ${result.count} occurrences`);
        return result;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchManager;
}
