import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsArray,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ValidationLevel {
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
}

export class ValidationIssueDto {
  @ApiProperty({
    description: 'Validation issue level',
    enum: ValidationLevel,
  })
  @IsEnum(ValidationLevel)
  level: ValidationLevel;

  @ApiProperty({ description: 'Issue message' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({ description: 'Node ID related to the issue' })
  @IsOptional()
  @IsString()
  nodeId?: string;

  @ApiPropertyOptional({ description: 'Connection ID related to the issue' })
  @IsOptional()
  @IsString()
  connectionId?: string;

  @ApiPropertyOptional({ description: 'Issue code for programmatic handling' })
  @IsOptional()
  @IsString()
  code?: string;
}

export class FlowValidationResultDto {
  @ApiProperty({ description: 'Whether the flow is valid' })
  isValid: boolean;

  @ApiProperty({
    description: 'List of validation issues',
    type: [ValidationIssueDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ValidationIssueDto)
  issues: ValidationIssueDto[];

  @ApiProperty({ description: 'Validation timestamp in ISO format' })
  @IsString()
  @IsNotEmpty()
  validatedAt: string;

  @ApiPropertyOptional({ description: 'Flow version that was validated' })
  @IsOptional()
  @IsString()
  flowVersion?: string;
}
