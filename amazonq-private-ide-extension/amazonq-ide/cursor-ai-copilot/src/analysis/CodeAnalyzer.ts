import * as vscode from 'vscode';
import { AICopilotProvider } from '../ai/AICopilotProvider';

export class CodeAnalyzer {
    private context: vscode.ExtensionContext;
    private aiProvider: AICopilotProvider;

    constructor(context: vscode.ExtensionContext, aiProvider: AICopilotProvider) {
        this.context = context;
        this.aiProvider = aiProvider;
    }

    async analyzeWord(word: string, document: vscode.TextDocument, position: vscode.Position): Promise<vscode.MarkdownString | null> {
        try {
            if (!this.aiProvider.isAuthenticated()) {
                return null;
            }

            // Get context around the word
            const context = this.getWordContext(document, position, word);
            const language = document.languageId;

            // Generate analysis
            const analysis = await this.generateAnalysis(word, context, language);
            
            if (!analysis) {
                return null;
            }

            return new vscode.MarkdownString(analysis);
        } catch (error) {
            console.error('Code analysis error:', error);
            return null;
        }
    }

    private getWordContext(document: vscode.TextDocument, position: vscode.Position, word: string): string {
        const startLine = Math.max(0, position.line - 2);
        const endLine = Math.min(document.lineCount - 1, position.line + 2);
        
        const contextLines: string[] = [];
        for (let i = startLine; i <= endLine; i++) {
            const line = document.lineAt(i).text;
            if (i === position.line) {
                // Highlight the word in the current line
                const highlightedLine = line.replace(
                    new RegExp(`\\b${word}\\b`, 'g'),
                    `**${word}**`
                );
                contextLines.push(highlightedLine);
            } else {
                contextLines.push(line);
            }
        }
        
        return contextLines.join('\\n');
    }

    private async generateAnalysis(word: string, context: string, language: string): Promise<string | null> {
        try {
            const prompt = \`Analyze this ${language} code and provide information about the highlighted word/identifier:

\`\`\`${language}
${context}
\`\`\`

Provide a brief analysis of what this identifier represents, its purpose, and any relevant information.\`;

            const analysis = await this.aiProvider.chat(prompt);
            return analysis;
        } catch (error) {
            console.error('Analysis generation failed:', error);
            return null;
        }
    }

    async analyzeSelection(selection: vscode.Selection, document: vscode.TextDocument): Promise<string | null> {
        try {
            if (!this.aiProvider.isAuthenticated()) {
                return null;
            }

            const selectedText = document.getText(selection);
            const language = document.languageId;

            const prompt = \`Analyze this ${language} code selection:

\`\`\`${language}
${selectedText}
\`\`\`

Provide a detailed analysis including:
- What this code does
- Potential issues or improvements
- Best practices suggestions
- Performance considerations\`;

            return await this.aiProvider.chat(prompt);
        } catch (error) {
            console.error('Selection analysis failed:', error);
            return null;
        }
    }

    async findBugs(code: string, language: string): Promise<string | null> {
        try {
            if (!this.aiProvider.isAuthenticated()) {
                return null;
            }

            const prompt = \`Review this ${language} code for potential bugs, security issues, and problems:

\`\`\`${language}
${code}
\`\`\`

Identify any bugs, security vulnerabilities, or issues. Provide specific line numbers and explanations.\`;

            return await this.aiProvider.chat(prompt);
        } catch (error) {
            console.error('Bug analysis failed:', error);
            return null;
        }
    }

    async suggestImprovements(code: string, language: string): Promise<string | null> {
        try {
            if (!this.aiProvider.isAuthenticated()) {
                return null;
            }

            const prompt = \`Suggest improvements for this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Provide specific suggestions for:
- Code readability
- Performance optimization
- Best practices
- Maintainability\`;

            return await this.aiProvider.chat(prompt);
        } catch (error) {
            console.error('Improvement suggestions failed:', error);
            return null;
        }
    }
}
