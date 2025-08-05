import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class ManualExecutionDto {
  @ApiProperty({ description: 'Flow UUID to execute' })
  @IsString()
  @IsNotEmpty()
  flowId: string;

  @ApiPropertyOptional({
    description: 'Additional metadata for the execution',
    type: 'object',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class ExecutionResponseDto {
  @ApiProperty({ description: 'Created execution UUID' })
  @IsString()
  @IsNotEmpty()
  executionId: string;

  @ApiPropertyOptional({ description: 'Response message' })
  @IsOptional()
  @IsString()
  message?: string;
}
