import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
} from 'class-validator';

export class FlowVersionDto {
  @ApiProperty({ description: 'Version number' })
  @IsNumber()
  version: number;

  @ApiProperty({ description: 'Flow UUID' })
  @IsString()
  @IsNotEmpty()
  flowId: string;

  @ApiProperty({ description: 'Version description or changelog' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Created timestamp in ISO format' })
  @IsString()
  @IsNotEmpty()
  createdAt: string;

  @ApiPropertyOptional({ description: 'User who created this version' })
  @IsOptional()
  @IsString()
  createdBy?: string;

  @ApiPropertyOptional({
    description: 'Flow data snapshot for this version',
    type: 'object',
  })
  @IsOptional()
  @IsObject()
  flowData?: Record<string, any>;

  @ApiProperty({ description: 'Whether this is the current active version' })
  isActive: boolean;
}
