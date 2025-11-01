const assert = require('assert');
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000';

async function testAPI(endpoint, options = {}) {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    return response.json();
}

async function runTests() {
    console.log('Starting Integration Tests...\n');
    let passed = 0;
    let failed = 0;

    async function test(name, fn) {
        try {
            await fn();
            console.log(`[PASS] ${name}`);
            passed++;
        } catch (error) {
            console.log(`[FAIL] ${name}: ${error.message}`);
            failed++;
        }
    }

    await test('Health Check', async () => {
        const result = await testAPI('/api/health');
        assert.strictEqual(result.status, 'healthy');
    });

    await test('Server Status', async () => {
        const result = await testAPI('/api/status');
        assert.strictEqual(result.status, 'running');
        assert(Array.isArray(result.features));
    });

    await test('Get All Panels', async () => {
        const result = await testAPI('/api/panels');
        assert(Array.isArray(result.panels));
        assert.strictEqual(result.panels.length, 4);
    });

    await test('File Explorer', async () => {
        const result = await testAPI('/api/files');
        assert.strictEqual(result.panel, 'files');
        assert(Array.isArray(result.files));
    });

    await test('Git Status', async () => {
        const result = await testAPI('/api/git/status');
        assert(result.branch);
    });

    await test('Create File', async () => {
        const result = await testAPI('/api/files/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: 'test-file.txt', content: 'test', type: 'file' })
        });
        assert.strictEqual(result.success, true);
    });

    await test('Terminal Execute', async () => {
        const result = await testAPI('/api/terminal/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ command: 'echo test' })
        });
        assert.strictEqual(result.success, true);
    });

    console.log(`\nTests Complete: ${passed} passed, ${failed} failed`);
    process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(error => {
    console.error('Test suite failed:', error);
    process.exit(1);
});
