import { ApiProperty } from '@nestjs/swagger';
import { FlowStatus } from './create-flow.dto';

export class FlowNodeResponseDto {
  @ApiProperty({ description: 'Node unique identifier' })
  id: string;

  @ApiProperty({ description: 'Node type from node-core registry' })
  type: string;

  @ApiProperty({ description: 'Node configuration', type: 'object' })
  config: Record<string, any>;

  @ApiProperty({ description: 'Node position in canvas', required: false })
  position?: { x: number; y: number };
}

export class FlowConnectionResponseDto {
  @ApiProperty({ description: 'Source node ID' })
  sourceId: string;

  @ApiProperty({ description: 'Target node ID' })
  targetId: string;

  @ApiProperty({ description: 'Source port', required: false })
  sourcePort?: string;

  @ApiProperty({ description: 'Target port', required: false })
  targetPort?: string;
}

export class FlowSummaryDto {
  @ApiProperty({ description: 'Flow unique identifier' })
  id: string;

  @ApiProperty({ description: 'Flow name' })
  name: string;

  @ApiProperty({ description: 'Flow description', required: false })
  description?: string;

  @ApiProperty({ description: 'Flow version' })
  version: number;

  @ApiProperty({ description: 'Flow status', enum: FlowStatus })
  status: FlowStatus;

  @ApiProperty({ description: 'Number of nodes in the flow' })
  nodeCount: number;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class FlowDto {
  @ApiProperty({ description: 'Flow unique identifier' })
  id: string;

  @ApiProperty({ description: 'Flow name' })
  name: string;

  @ApiProperty({ description: 'Flow description', required: false })
  description?: string;

  @ApiProperty({
    description: 'Array of node instances',
    type: [FlowNodeResponseDto],
  })
  nodes: FlowNodeResponseDto[];

  @ApiProperty({
    description: 'Array of node connections',
    type: [FlowConnectionResponseDto],
  })
  connections: FlowConnectionResponseDto[];

  @ApiProperty({ description: 'Flow version' })
  version: number;

  @ApiProperty({ description: 'Flow status', enum: FlowStatus })
  status: FlowStatus;

  @ApiProperty({ description: 'Flow variables', required: false })
  variables?: Array<{
    name: string;
    type: string;
    value: any;
  }>;

  @ApiProperty({ description: 'Additional metadata', required: false })
  metadata?: Record<string, any>;

  @ApiProperty({ description: 'Creator user ID', required: false })
  createdBy?: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class PaginationMetaDto {
  @ApiProperty({ description: 'Current page number' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  limit: number;

  @ApiProperty({ description: 'Total number of items' })
  total: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;
}

export class PaginatedFlowsDto {
  @ApiProperty({ description: 'Array of flows', type: [FlowSummaryDto] })
  data: FlowSummaryDto[];

  @ApiProperty({ description: 'Pagination metadata', type: PaginationMetaDto })
  pagination: PaginationMetaDto;
}

export class ValidationErrorDto {
  @ApiProperty({ description: 'Field that failed validation' })
  field: string;

  @ApiProperty({ description: 'Error message' })
  message: string;

  @ApiProperty({ description: 'Error code' })
  code: string;
}

export class FlowValidationDto {
  @ApiProperty({ description: 'Whether the flow is valid' })
  isValid: boolean;

  @ApiProperty({ description: 'Validation errors', type: [ValidationErrorDto] })
  errors: ValidationErrorDto[];

  @ApiProperty({
    description: 'Validation warnings',
    type: [ValidationErrorDto],
  })
  warnings: ValidationErrorDto[];
}

export class FlowExecutionDto {
  @ApiProperty({ description: 'Execution unique identifier' })
  id: string;

  @ApiProperty({ description: 'Flow ID being executed' })
  flowId: string;

  @ApiProperty({ description: 'Execution status' })
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

  @ApiProperty({ description: 'Execution start timestamp' })
  startedAt: Date;

  @ApiProperty({
    description: 'Execution completion timestamp',
    required: false,
  })
  completedAt?: Date;

  @ApiProperty({ description: 'Execution progress percentage' })
  progress: number;

  @ApiProperty({ description: 'Error message if failed', required: false })
  error?: string;

  @ApiProperty({ description: 'Execution results', required: false })
  results?: Record<string, any>;
}
