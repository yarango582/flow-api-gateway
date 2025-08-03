import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { MessagingService } from '../messaging/messaging.service';
import {
  CreateFlowDto,
  UpdateFlowDto,
  FlowQueryDto,
  FlowStatus,
  FlowDto,
  FlowSummaryDto,
  PaginatedFlowsDto,
  FlowValidationDto,
  FlowExecutionDto,
} from './dto';

export interface FlowNode {
  id: string;
  type: string;
  config: any;
  position?: { x: number; y: number };
}

export interface FlowConnection {
  sourceId: string;
  targetId: string;
  sourcePort?: string;
  targetPort?: string;
}

export interface Flow {
  id: string;
  name: string;
  description?: string;
  status: FlowStatus;
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export interface FlowExecutionStatus {
  id: string;
  flowId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  progress?: number;
}

@Injectable()
export class FlowsService {
  // In a real implementation, this would be connected to a database
  private flows: Map<string, Flow> = new Map();
  private executions: Map<string, FlowExecutionStatus> = new Map();

  constructor(private readonly messagingService: MessagingService) {}

  async createFlow(createFlowDto: CreateFlowDto): Promise<FlowDto> {
    const id = this.generateId();
    const now = new Date();

    const flow: Flow = {
      id,
      ...createFlowDto,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    // Validate flow structure
    this.validateFlowStructure(flow);

    this.flows.set(id, flow);
    return this.mapToFlowDto(flow);
  }

  async getFlows(query: FlowQueryDto): Promise<PaginatedFlowsDto> {
    let flows = Array.from(this.flows.values());

    // Apply filters
    if (query.status) {
      flows = flows.filter((flow) => flow.status === query.status);
    }

    if (query.search) {
      const searchTerm = query.search.toLowerCase();
      flows = flows.filter(
        (flow) =>
          flow.name.toLowerCase().includes(searchTerm) ||
          flow.description?.toLowerCase().includes(searchTerm),
      );
    }

    // Sort by updatedAt desc
    flows.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    // Apply pagination
    const total = flows.length;
    const page = query.page || 1;
    const limit = query.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedFlows = flows.slice(startIndex, endIndex);

    return {
      data: paginatedFlows.map((flow) => this.mapToFlowSummaryDto(flow)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getFlowById(id: string): Promise<FlowDto> {
    const flow = this.flows.get(id);
    if (!flow) {
      throw new NotFoundException(`Flow with ID ${id} not found`);
    }
    return this.mapToFlowDto(flow);
  }

  async updateFlow(id: string, updateFlowDto: UpdateFlowDto): Promise<FlowDto> {
    const existingFlow = await this.getFlowById(id);

    const updatedFlow: Flow = {
      ...existingFlow,
      ...updateFlowDto,
      updatedAt: new Date(),
      version: existingFlow.version + 1,
    };

    // Validate updated flow structure
    this.validateFlowStructure(updatedFlow);

    this.flows.set(id, updatedFlow);
    return this.mapToFlowDto(updatedFlow);
  }

  async deleteFlow(id: string): Promise<void> {
    // Check if flow exists by calling getFlowById
    await this.getFlowById(id);

    // Check if flow is currently executing
    const hasRunningExecution = Array.from(this.executions.values()).some(
      (execution) => execution.flowId === id && execution.status === 'running',
    );

    if (hasRunningExecution) {
      throw new BadRequestException(
        'Cannot delete flow with running executions',
      );
    }

    this.flows.delete(id);
  }

  async executeFlow(id: string): Promise<FlowExecutionDto> {
    const flow = this.flows.get(id);
    if (!flow) {
      throw new NotFoundException(`Flow with ID ${id} not found`);
    }

    if (flow.status !== FlowStatus.ACTIVE) {
      throw new BadRequestException('Only active flows can be executed');
    }

    // Send execution request to Orchestrator via RabbitMQ
    const { executionId } =
      await this.messagingService.sendFlowExecutionRequest(
        {
          id: flow.id,
          name: flow.name,
          version: flow.version,
          nodes: flow.nodes,
          connections: flow.connections,
        },
        {
          priority: 'normal', // Could be configurable based on flow priority
        },
      );

    // Create local execution record for tracking
    const execution: FlowExecutionStatus = {
      id: executionId,
      flowId: id,
      status: 'pending',
      startedAt: new Date(),
      progress: 0,
    };

    this.executions.set(executionId, execution);

    return this.mapToFlowExecutionDto(execution);
  }

  async validateFlow(id: string): Promise<FlowValidationDto> {
    const flow = this.flows.get(id);
    if (!flow) {
      throw new NotFoundException(`Flow with ID ${id} not found`);
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic validation
    if (!flow.nodes || flow.nodes.length === 0) {
      errors.push('Flow must contain at least one node');
    }

    // Check for disconnected nodes
    const connectedNodeIds = new Set();
    flow.connections.forEach((conn) => {
      connectedNodeIds.add(conn.sourceId);
      connectedNodeIds.add(conn.targetId);
    });

    const disconnectedNodes = flow.nodes.filter(
      (node) => !connectedNodeIds.has(node.id) && flow.nodes.length > 1,
    );

    if (disconnectedNodes.length > 0) {
      warnings.push(`${disconnectedNodes.length} disconnected nodes found`);
    }

    return {
      isValid: errors.length === 0,
      errors: errors.map((error) => ({
        field: 'flow',
        message: error,
        code: 'VALIDATION_ERROR',
      })),
      warnings: warnings.map((warning) => ({
        field: 'flow',
        message: warning,
        code: 'VALIDATION_WARNING',
      })),
    };
  }

  async getFlowStatus(id: string): Promise<{
    flow: FlowDto;
    executions: FlowExecutionDto[];
    lastExecution?: FlowExecutionDto;
  }> {
    const flow = await this.getFlowById(id);
    const executions = Array.from(this.executions.values())
      .filter((execution) => execution.flowId === id)
      .map((execution) => this.mapToFlowExecutionDto(execution));

    const lastExecution = executions
      .sort(
        (a, b) =>
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
      )
      .find(() => true);

    return {
      flow,
      executions,
      lastExecution,
    };
  }

  // Mapping methods
  private mapToFlowDto(flow: Flow): FlowDto {
    return {
      id: flow.id,
      name: flow.name,
      description: flow.description,
      nodes: flow.nodes,
      connections: flow.connections,
      version: flow.version,
      status: flow.status,
      metadata: flow.metadata,
      createdAt: flow.createdAt,
      updatedAt: flow.updatedAt,
    };
  }

  private mapToFlowSummaryDto(flow: Flow): FlowSummaryDto {
    return {
      id: flow.id,
      name: flow.name,
      description: flow.description,
      version: flow.version,
      status: flow.status,
      nodeCount: flow.nodes.length,
      createdAt: flow.createdAt,
      updatedAt: flow.updatedAt,
    };
  }

  private mapToFlowExecutionDto(
    execution: FlowExecutionStatus,
  ): FlowExecutionDto {
    return {
      id: execution.id,
      flowId: execution.flowId,
      status: execution.status,
      startedAt: execution.startedAt!,
      completedAt: execution.completedAt,
      progress: execution.progress || 0,
      error: execution.error,
    };
  }

  private generateId(): string {
    return uuidv4();
  }

  private validateFlowStructure(flow: Flow): void {
    // Validate node IDs are unique
    const nodeIds = flow.nodes.map((node) => node.id);
    const uniqueNodeIds = new Set(nodeIds);
    if (nodeIds.length !== uniqueNodeIds.size) {
      throw new BadRequestException('Flow contains duplicate node IDs');
    }

    // Validate connections reference existing nodes
    const validNodeIds = new Set(nodeIds);
    for (const connection of flow.connections) {
      if (!validNodeIds.has(connection.sourceId)) {
        throw new BadRequestException(
          `Connection references non-existent source node: ${connection.sourceId}`,
        );
      }
      if (!validNodeIds.has(connection.targetId)) {
        throw new BadRequestException(
          `Connection references non-existent target node: ${connection.targetId}`,
        );
      }
    }
  }

  private async simulateExecution(executionId: string): Promise<void> {
    const execution = this.executions.get(executionId);
    if (!execution) return;

    // Simulate execution progress
    setTimeout(() => {
      execution.status = 'running';
      execution.progress = 25;
      this.executions.set(executionId, execution);
    }, 1000);

    setTimeout(() => {
      execution.progress = 50;
      this.executions.set(executionId, execution);
    }, 2000);

    setTimeout(() => {
      execution.progress = 75;
      this.executions.set(executionId, execution);
    }, 3000);

    setTimeout(() => {
      execution.status = 'completed';
      execution.progress = 100;
      execution.completedAt = new Date();
      this.executions.set(executionId, execution);
    }, 4000);
  }
}
