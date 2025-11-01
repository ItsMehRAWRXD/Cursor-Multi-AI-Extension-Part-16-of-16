class TestRunner {
    constructor(ide) {
        this.ide = ide;
        this.tests = [];
        this.results = [];
    }

    async discoverTests() {
        console.log('Discovering tests...');
        return { tests: this.tests };
    }

    async runTests(pattern = '*') {
        console.log('Running tests:', pattern);
        this.results = [
            { name: 'Sample Test', status: 'passed', duration: 123 }
        ];
        return { results: this.results, passed: 1, failed: 0 };
    }

    async runTest(testName) {
        console.log('Running test:', testName);
        return { status: 'passed', duration: 100 };
    }

    getResults() {
        return this.results;
    }
}

module.exports = TestRunner;
