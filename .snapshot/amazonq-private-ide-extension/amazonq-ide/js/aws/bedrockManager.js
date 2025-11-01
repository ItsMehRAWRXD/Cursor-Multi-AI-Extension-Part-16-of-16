const AWS = require('aws-sdk');

class BedrockManager {
    constructor() {
        this.bedrock = new AWS.BedrockRuntime({ region: process.env.AWS_REGION || 'us-east-1' });
        this.modelId = 'anthropic.claude-3-sonnet-20240229-v1:0';
    }

    async generateCode(prompt, context = '') {
        const body = {
            anthropic_version: 'bedrock-2023-05-31',
            max_tokens: 4096,
            messages: [{ role: 'user', content: `${context}\n\n${prompt}` }]
        };

        const params = {
            modelId: this.modelId,
            contentType: 'application/json',
            accept: 'application/json',
            body: JSON.stringify(body)
        };

        try {
            const response = await this.bedrock.invokeModel(params).promise();
            const result = JSON.parse(response.body.toString());
            return { success: true, content: result.content[0].text, usage: result.usage };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async explainCode(code, language) {
        return this.generateCode(`Explain this ${language} code:\n\n${code}`);
    }

    async optimizeCode(code, language) {
        return this.generateCode(`Optimize this ${language} code:\n\n${code}`);
    }

    async generateTests(code, language) {
        return this.generateCode(`Generate unit tests for this ${language} code:\n\n${code}`);
    }
}

module.exports = BedrockManager;
