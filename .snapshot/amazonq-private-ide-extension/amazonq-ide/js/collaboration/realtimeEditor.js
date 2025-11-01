class RealtimeEditor {
    constructor(documentId) {
        this.documentId = documentId;
        this.content = '';
        this.cursors = new Map();
        this.version = 0;
    }

    applyOperation(op) {
        const { type, position, text } = op;
        
        if (type === 'insert') {
            this.content = this.content.slice(0, position) + text + this.content.slice(position);
        } else if (type === 'delete') {
            this.content = this.content.slice(0, position) + this.content.slice(position + text.length);
        }
        
        this.version++;
    }

    updateCursor(userId, position) {
        this.cursors.set(userId, { position, timestamp: Date.now() });
    }

    getContent() {
        return this.content;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = RealtimeEditor;
}
