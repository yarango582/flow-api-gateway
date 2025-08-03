import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import {
  RabbitMQClient,
  RabbitMQConfig,
  MessageFactory,
  RoutingKeys,
  Exchanges,
  TaskPriority,
} from '@flow-platform/node-core';
import { AppConfigService } from '../config/app-config.service';

@Injectable()
export class MessagingService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MessagingService.name);
  private rabbitMQClient: RabbitMQClient;

  constructor(private readonly configService: AppConfigService) {}

  async onModuleInit() {
    try {
      const config: RabbitMQConfig = {
        url: this.configService.rabbitmqUrl,
        exchange: Exchanges.MAIN,
        prefetch: this.configService.rabbitmqPrefetch,
      };

      this.rabbitMQClient = new RabbitMQClient(config);
      await this.rabbitMQClient.connect();

      this.logger.log('RabbitMQ connection established successfully');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    if (this.rabbitMQClient) {
      await this.rabbitMQClient.disconnect();
      this.logger.log('RabbitMQ connection closed');
    }
  }

  /**
   * Send a flow execution request to the Orchestrator
   */
  async sendFlowExecutionRequest(
    flowData: {
      id: string;
      name: string;
      version: number;
      nodes: Array<{
        id: string;
        type: string;
        config: Record<string, any>;
        position?: { x: number; y: number };
      }>;
      connections: Array<{
        sourceId: string;
        targetId: string;
        sourcePort?: string;
        targetPort?: string;
      }>;
    },
    options: {
      priority?: TaskPriority;
      userId?: string;
      inputs?: Record<string, any>;
    } = {},
  ): Promise<{ executionId: string }> {
    const message = MessageFactory.createFlowExecutionMessage({
      flowId: flowData.id,
      priority: options.priority || 'normal',
      flowData: {
        name: flowData.name,
        version: flowData.version,
        nodes: flowData.nodes,
        connections: flowData.connections,
      },
      inputs: options.inputs,
      userId: options.userId,
      triggeredBy: 'api',
    });

    const routingKey = this.getFlowRoutingKey(message.priority);

    await this.rabbitMQClient.publish(Exchanges.MAIN, routingKey, message, {
      persistent: true,
      priority: this.getPriorityNumber(message.priority),
    });

    this.logger.log(
      `Flow execution request sent: ${message.executionId} for flow ${flowData.id}`,
    );

    return { executionId: message.executionId };
  }

  private getFlowRoutingKey(priority: TaskPriority): string {
    switch (priority) {
      case 'high':
        return RoutingKeys.FLOW_EXECUTE_HIGH;
      case 'low':
        return RoutingKeys.FLOW_EXECUTE_LOW;
      default:
        return RoutingKeys.FLOW_EXECUTE_NORMAL;
    }
  }

  private getPriorityNumber(priority: TaskPriority): number {
    switch (priority) {
      case 'high':
        return 10;
      case 'low':
        return 1;
      default:
        return 5;
    }
  }
}
