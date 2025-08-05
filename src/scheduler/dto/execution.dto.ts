import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ExecutionStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  TIMEOUT = 'timeout',
}

export class NodeExecutionDto {
  @ApiProperty({ description: 'Node unique identifier' })
  @IsString()
  @IsNotEmpty()
  nodeId: string;

  @ApiProperty({ description: 'Node type' })
  @IsString()
  @IsNotEmpty()
  nodeType: string;

  @ApiProperty({ description: 'Execution status', enum: ExecutionStatus })
  @IsEnum(ExecutionStatus)
  status: ExecutionStatus;

  @ApiProperty({ description: 'Start time in ISO format' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiPropertyOptional({ description: 'End time in ISO format' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({ description: 'Duration in milliseconds' })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiProperty({ description: 'Number of records processed' })
  @IsNumber()
  recordsProcessed: number;

  @ApiPropertyOptional({ description: 'Error message if failed' })
  @IsOptional()
  @IsString()
  errorMessage?: string;
}

export class ExecutionDto {
  @ApiProperty({ description: 'Execution unique identifier' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Flow UUID that was executed' })
  @IsString()
  @IsNotEmpty()
  flowId: string;

  @ApiPropertyOptional({
    description: 'Schedule UUID if triggered by schedule',
  })
  @IsOptional()
  @IsString()
  scheduleId?: string;

  @ApiProperty({ description: 'Execution status', enum: ExecutionStatus })
  @IsEnum(ExecutionStatus)
  status: ExecutionStatus;

  @ApiProperty({ description: 'Start time in ISO format' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiPropertyOptional({ description: 'End time in ISO format' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({ description: 'Duration in milliseconds' })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiProperty({ description: 'Number of records processed' })
  @IsNumber()
  recordsProcessed: number;

  @ApiPropertyOptional({ description: 'Error message if failed' })
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiProperty({ description: 'Number of retry attempts' })
  @IsNumber()
  retryCount: number;

  @ApiProperty({
    description: 'Node executions details',
    type: [NodeExecutionDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NodeExecutionDto)
  nodeExecutions: NodeExecutionDto[];
}
