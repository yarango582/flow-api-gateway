import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import {
  RabbitMQClient,
  RabbitMQConfig,
  RoutingKeys,
  Exchanges,
  TaskPriority,
  FlowExecutionMessage,
} from 'flow-platform-node-core';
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
   * Publish a flow execution message using node-core types
   */
  async publishFlowExecution(message: FlowExecutionMessage): Promise<void> {
    const routingKey = this.getFlowRoutingKey(message.priority);

    await this.rabbitMQClient.publish(Exchanges.MAIN, routingKey, message, {
      persistent: true,
      priority: this.getPriorityNumber(message.priority),
    });

    this.logger.log(
      `Flow execution message sent: ${message.executionId} for flow ${message.flowId}`,
    );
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
        return 2;
      case 'normal':
        return 1;
      case 'low':
        return 0;
      default:
        return 1;
    }
  }
}
