import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

export interface ExecutionUpdateEvent {
  executionId: string;
  flowId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress?: {
    completedNodes: number;
    totalNodes: number;
    currentNodeId?: string;
    percentage: number;
  };
  nodeUpdate?: {
    nodeId: string;
    nodeType: string;
    status: 'started' | 'completed' | 'failed';
    duration?: number;
    recordsProcessed?: number;
    error?: string;
  };
  logs?: Array<{
    timestamp: Date;
    level: string;
    message: string;
    nodeId?: string;
    metadata?: any;
  }>;
  metrics?: {
    duration: number;
    recordsProcessed: number;
    memoryUsage: number;
    cpuUsage: number;
  };
}

export interface ClientSubscription {
  executionIds: Set<string>;
  flowIds: Set<string>;
  userId?: string;
  rooms: Set<string>;
}

@WebSocketGateway({
  cors: {
    origin: process.env.WS_CORS_ORIGINS?.split(',') || [
      'http://localhost:5173',
    ],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: '/realtime',
})
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private clientSubscriptions = new Map<string, ClientSubscription>();

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
    this.server = server;
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.clientSubscriptions.set(client.id, {
      executionIds: new Set(),
      flowIds: new Set(),
      rooms: new Set(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.clientSubscriptions.delete(client.id);
  }

  @SubscribeMessage('subscribe_execution')
  handleSubscribeExecution(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { executionId: string },
  ) {
    const subscription = this.clientSubscriptions.get(client.id);
    if (subscription) {
      subscription.executionIds.add(data.executionId);
      client.join(`execution:${data.executionId}`);
      this.logger.log(
        `Client ${client.id} subscribed to execution ${data.executionId}`,
      );
    }
  }

  @SubscribeMessage('unsubscribe_execution')
  handleUnsubscribeExecution(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { executionId: string },
  ) {
    const subscription = this.clientSubscriptions.get(client.id);
    if (subscription) {
      subscription.executionIds.delete(data.executionId);
      client.leave(`execution:${data.executionId}`);
      this.logger.log(
        `Client ${client.id} unsubscribed from execution ${data.executionId}`,
      );
    }
  }

  @SubscribeMessage('subscribe_flow')
  handleSubscribeFlow(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { flowId: string },
  ) {
    const subscription = this.clientSubscriptions.get(client.id);
    if (subscription) {
      subscription.flowIds.add(data.flowId);
      client.join(`flow:${data.flowId}`);
      this.logger.log(`Client ${client.id} subscribed to flow ${data.flowId}`);
    }
  }

  @SubscribeMessage('unsubscribe_flow')
  handleUnsubscribeFlow(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { flowId: string },
  ) {
    const subscription = this.clientSubscriptions.get(client.id);
    if (subscription) {
      subscription.flowIds.delete(data.flowId);
      client.leave(`flow:${data.flowId}`);
      this.logger.log(
        `Client ${client.id} unsubscribed from flow ${data.flowId}`,
      );
    }
  }

  @SubscribeMessage('get_execution_status')
  handleGetExecutionStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { executionId: string },
  ) {
    // This would normally query the execution status from database or cache
    // For now, we'll send a mock response
    client.emit('execution_status', {
      executionId: data.executionId,
      status: 'running',
      progress: {
        percentage: 45,
        completedNodes: 2,
        totalNodes: 5,
        currentNodeId: 'node-3',
      },
    });
  }

  // Method to broadcast execution updates (called from services)
  broadcastExecutionUpdate(update: ExecutionUpdateEvent) {
    this.server
      .to(`execution:${update.executionId}`)
      .emit('execution_update', update);

    this.server.to(`flow:${update.flowId}`).emit('execution_update', update);

    this.logger.log(`Broadcasted execution update for ${update.executionId}`);
  }

  // Method to broadcast system metrics
  broadcastSystemMetrics(metrics: any) {
    this.server.emit('system_metrics', metrics);
  }

  // Method to broadcast flow events
  broadcastFlowEvent(flowId: string, event: string, data: any) {
    this.server.to(`flow:${flowId}`).emit('flow_event', {
      flowId,
      event,
      data,
      timestamp: new Date(),
    });
  }

  // Get connected clients count
  getConnectedClientsCount(): number {
    return this.server.sockets.sockets.size;
  }

  // Get subscription statistics
  getSubscriptionStats() {
    const stats = {
      totalClients: this.clientSubscriptions.size,
      executionSubscriptions: 0,
      flowSubscriptions: 0,
    };

    for (const subscription of this.clientSubscriptions.values()) {
      stats.executionSubscriptions += subscription.executionIds.size;
      stats.flowSubscriptions += subscription.flowIds.size;
    }

    return stats;
  }
}
