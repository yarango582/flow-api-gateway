import { Injectable, Logger } from '@nestjs/common';
import { cpus, totalmem } from 'os';

export interface SystemMetrics {
  timestamp: Date;
  cpu: {
    usage: number;
    cores: number;
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  uptime: number;
  activeConnections: number;
  requestsPerMinute: number;
}

export interface ExecutionMetrics {
  executionId: string;
  flowId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  status: string;
  nodesExecuted: number;
  totalNodes: number;
  performance: {
    avgNodeExecutionTime: number;
    totalExecutionTime: number;
    throughput: number;
  };
}

export interface FlowMetrics {
  flowId: string;
  flowName: string;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number;
  lastExecution?: Date;
  performance: {
    successRate: number;
    avgExecutionTime: number;
    executionsPerHour: number;
  };
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  components: {
    database: 'up' | 'down';
    redis: 'up' | 'down';
    rabbitmq: 'up' | 'down';
    workers: {
      active: number;
      total: number;
      status: 'healthy' | 'warning' | 'critical';
    };
  };
  metrics: {
    responseTime: number;
    errorRate: number;
    throughput: number;
  };
}

@Injectable()
export class MonitoringService {
  private readonly logger = new Logger(MonitoringService.name);
  private metricsHistory: SystemMetrics[] = [];
  private executionMetrics: Map<string, ExecutionMetrics> = new Map();
  private flowMetrics: Map<string, FlowMetrics> = new Map();

  constructor() {
    // Initialize with some sample data
    this.initializeSampleData();

    // Start collecting metrics every 30 seconds
    setInterval(() => {
      this.collectSystemMetrics();
    }, 30000);
  }

  async getSystemMetrics(): Promise<SystemMetrics> {
    const metrics: SystemMetrics = {
      timestamp: new Date(),
      cpu: {
        usage: this.getCpuUsage(),
        cores: cpus().length,
      },
      memory: this.getMemoryUsage(),
      uptime: process.uptime(),
      activeConnections: this.getActiveConnections(),
      requestsPerMinute: this.getRequestsPerMinute(),
    };

    return metrics;
  }

  async getSystemMetricsHistory(hours: number): Promise<SystemMetrics[]> {
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.metricsHistory.filter(
      (metric) => metric.timestamp >= cutoffTime,
    );
  }

  async getExecutionMetrics(
    executionId: string,
  ): Promise<ExecutionMetrics | null> {
    return this.executionMetrics.get(executionId) || null;
  }

  async getAllFlowMetrics(): Promise<FlowMetrics[]> {
    return Array.from(this.flowMetrics.values());
  }

  async getFlowMetrics(flowId: string): Promise<FlowMetrics | null> {
    return this.flowMetrics.get(flowId) || null;
  }

  async getSystemHealth(): Promise<SystemHealth> {
    const systemMetrics = await this.getSystemMetrics();

    return {
      status: this.calculateOverallHealth(systemMetrics),
      components: {
        database: 'up', // TODO: Implement actual health checks
        redis: 'up',
        rabbitmq: 'up',
        workers: {
          active: 3,
          total: 5,
          status: 'healthy',
        },
      },
      metrics: {
        responseTime: 150, // ms
        errorRate: 0.01, // 1%
        throughput: 120, // requests/minute
      },
    };
  }

  // Helper methods
  private getCpuUsage(): number {
    // Simplified CPU usage calculation
    const usage = process.cpuUsage();
    return Math.round((usage.user + usage.system) / 1000000); // Convert to percentage
  }

  private getMemoryUsage() {
    const usage = process.memoryUsage();
    const totalMemory = totalmem();

    return {
      used: Math.round(usage.heapUsed / 1024 / 1024), // MB
      total: Math.round(totalMemory / 1024 / 1024), // MB
      percentage: Math.round((usage.heapUsed / totalMemory) * 100),
    };
  }

  private getActiveConnections(): number {
    // TODO: Implement actual connection counting
    return Math.floor(Math.random() * 50) + 10;
  }

  private getRequestsPerMinute(): number {
    // TODO: Implement actual request counting
    return Math.floor(Math.random() * 200) + 50;
  }

  private calculateOverallHealth(
    metrics: SystemMetrics,
  ): 'healthy' | 'warning' | 'critical' {
    if (metrics.cpu.usage > 90 || metrics.memory.percentage > 90) {
      return 'critical';
    }
    if (metrics.cpu.usage > 70 || metrics.memory.percentage > 70) {
      return 'warning';
    }
    return 'healthy';
  }

  private collectSystemMetrics(): void {
    this.getSystemMetrics().then((metrics) => {
      this.metricsHistory.push(metrics);

      // Keep only last 24 hours of data
      const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000);
      this.metricsHistory = this.metricsHistory.filter(
        (metric) => metric.timestamp >= cutoffTime,
      );

      this.logger.debug(
        `Collected system metrics: CPU ${metrics.cpu.usage}%, Memory ${metrics.memory.percentage}%`,
      );
    });
  }

  private initializeSampleData(): void {
    // Initialize with some sample flow metrics
    this.flowMetrics.set('sample-flow-1', {
      flowId: 'sample-flow-1',
      flowName: 'Data Processing Flow',
      totalExecutions: 150,
      successfulExecutions: 145,
      failedExecutions: 5,
      averageExecutionTime: 2500,
      lastExecution: new Date(),
      performance: {
        successRate: 96.7,
        avgExecutionTime: 2500,
        executionsPerHour: 12,
      },
    });

    this.flowMetrics.set('sample-flow-2', {
      flowId: 'sample-flow-2',
      flowName: 'Report Generation Flow',
      totalExecutions: 75,
      successfulExecutions: 72,
      failedExecutions: 3,
      averageExecutionTime: 4200,
      lastExecution: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      performance: {
        successRate: 96.0,
        avgExecutionTime: 4200,
        executionsPerHour: 6,
      },
    });
  }
}
