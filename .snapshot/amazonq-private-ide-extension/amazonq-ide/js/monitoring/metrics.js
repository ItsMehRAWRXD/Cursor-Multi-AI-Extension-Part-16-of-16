class MetricsCollector {
    constructor() {
        this.metrics = {
            requests: 0,
            errors: 0,
            responseTime: [],
            activeUsers: 0,
            fileOperations: 0
        };
        this.startTime = Date.now();
    }

    recordRequest(duration) {
        this.metrics.requests++;
        this.metrics.responseTime.push(duration);
        if (this.metrics.responseTime.length > 1000) {
            this.metrics.responseTime.shift();
        }
    }

    recordError() {
        this.metrics.errors++;
    }

    recordFileOperation() {
        this.metrics.fileOperations++;
    }

    setActiveUsers(count) {
        this.metrics.activeUsers = count;
    }

    getMetrics() {
        const avgResponseTime = this.metrics.responseTime.length > 0
            ? this.metrics.responseTime.reduce((a, b) => a + b, 0) / this.metrics.responseTime.length
            : 0;

        return {
            uptime: Date.now() - this.startTime,
            requests: this.metrics.requests,
            errors: this.metrics.errors,
            errorRate: this.metrics.requests > 0 ? (this.metrics.errors / this.metrics.requests) * 100 : 0,
            avgResponseTime: Math.round(avgResponseTime),
            activeUsers: this.metrics.activeUsers,
            fileOperations: this.metrics.fileOperations
        };
    }

    async sendToCloudWatch(namespace = 'AmazonQIDE') {
        if (typeof window !== 'undefined') return;
        
        const AWS = require('aws-sdk');
        const cloudwatch = new AWS.CloudWatch({ region: process.env.AWS_REGION || 'us-east-1' });
        
        const metrics = this.getMetrics();
        const params = {
            Namespace: namespace,
            MetricData: [
                {
                    MetricName: 'Requests',
                    Value: metrics.requests,
                    Unit: 'Count',
                    Timestamp: new Date()
                },
                {
                    MetricName: 'Errors',
                    Value: metrics.errors,
                    Unit: 'Count',
                    Timestamp: new Date()
                },
                {
                    MetricName: 'ErrorRate',
                    Value: metrics.errorRate,
                    Unit: 'Percent',
                    Timestamp: new Date()
                },
                {
                    MetricName: 'ResponseTime',
                    Value: metrics.avgResponseTime,
                    Unit: 'Milliseconds',
                    Timestamp: new Date()
                },
                {
                    MetricName: 'ActiveUsers',
                    Value: metrics.activeUsers,
                    Unit: 'Count',
                    Timestamp: new Date()
                }
            ]
        };

        try {
            await cloudwatch.putMetricData(params).promise();
        } catch (error) {
            console.error('Failed to send metrics to CloudWatch:', error);
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetricsCollector;
}
