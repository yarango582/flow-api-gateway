import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

// Este DTO es solo para referencia futura - los nodos vienen de la librería node-core
export class NodeRegistrationDto {
  @ApiProperty({ description: 'Node type identifier' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ description: 'Node display name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Node description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Node version' })
  @IsString()
  @IsNotEmpty()
  version: string;

  @ApiPropertyOptional({
    description: 'Node metadata',
    type: 'object',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
