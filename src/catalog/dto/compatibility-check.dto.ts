import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, IsNotEmpty } from 'class-validator';

export class CompatibilityCheckDto {
  @ApiProperty({
    description: 'Array of node types to check compatibility for',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  nodeTypes: string[];
}

export class CompatibilityResultDto {
  @ApiProperty({ description: 'Whether nodes are compatible' })
  isCompatible: boolean;

  @ApiProperty({
    description: 'List of compatibility issues if any',
    type: [String],
  })
  @IsArray()
  issues: string[];
}
