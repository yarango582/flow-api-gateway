import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class BulkScheduleOperationDto {
  @ApiProperty({
    description: 'Array of schedule IDs to operate on',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  scheduleIds: string[];
}

export class BulkOperationErrorDto {
  @ApiProperty({ description: 'Schedule ID that failed' })
  @IsString()
  @IsNotEmpty()
  scheduleId: string;

  @ApiProperty({ description: 'Error message' })
  @IsString()
  @IsNotEmpty()
  error: string;
}

export class BulkOperationResultDto {
  @ApiProperty({ description: 'Number of successful operations' })
  @IsNumber()
  successCount: number;

  @ApiProperty({ description: 'Number of failed operations' })
  @IsNumber()
  failureCount: number;

  @ApiProperty({
    description: 'List of errors for failed operations',
    type: [BulkOperationErrorDto],
  })
  @IsArray()
  errors: BulkOperationErrorDto[];
}
