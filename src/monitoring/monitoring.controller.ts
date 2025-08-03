import { Controller, Get, Query, Param, Logger } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { MonitoringService } from './monitoring.service';

@ApiTags('Monitoring')
@Controller('monitoring')
export class MonitoringController {
  private readonly logger = new Logger(MonitoringController.name);

  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('system')
  @ApiOperation({
    summary: 'Get system metrics',
    description: 'Returns current system performance metrics',
  })
  @ApiResponse({
    status: 200,
    description: 'System metrics retrieved successfully',
  })
  async getSystemMetrics() {
    this.logger.log('Getting system metrics');
    return this.monitoringService.getSystemMetrics();
  }

  @Get('system/history')
  @ApiOperation({
    summary: 'Get system metrics history',
    description:
      'Returns historical system metrics for the specified time period',
  })
  @ApiQuery({
    name: 'hours',
    required: false,
    description: 'Number of hours to look back (default: 24)',
  })
  @ApiResponse({
    status: 200,
    description: 'System metrics history retrieved successfully',
  })
  async getSystemMetricsHistory(@Query('hours') hours?: string) {
    const hoursNumber = hours ? parseInt(hours, 10) : 24;
    this.logger.log(`Getting system metrics history for ${hoursNumber} hours`);
    return this.monitoringService.getSystemMetricsHistory(hoursNumber);
  }

  @Get('execution/:executionId')
  @ApiOperation({
    summary: 'Get execution metrics',
    description: 'Returns metrics for a specific flow execution',
  })
  @ApiParam({ name: 'executionId', description: 'Execution ID' })
  @ApiResponse({
    status: 200,
    description: 'Execution metrics retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Execution not found',
  })
  async getExecutionMetrics(@Param('executionId') executionId: string) {
    this.logger.log(`Getting execution metrics for: ${executionId}`);
    return this.monitoringService.getExecutionMetrics(executionId);
  }

  @Get('flows')
  @ApiOperation({
    summary: 'Get all flow metrics',
    description: 'Returns performance metrics for all flows',
  })
  @ApiResponse({
    status: 200,
    description: 'Flow metrics retrieved successfully',
  })
  async getAllFlowMetrics() {
    this.logger.log('Getting metrics for all flows');
    return this.monitoringService.getAllFlowMetrics();
  }

  @Get('flows/:flowId')
  @ApiOperation({
    summary: 'Get flow metrics',
    description: 'Returns performance metrics for a specific flow',
  })
  @ApiParam({ name: 'flowId', description: 'Flow ID' })
  @ApiResponse({
    status: 200,
    description: 'Flow metrics retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Flow not found',
  })
  async getFlowMetrics(@Param('flowId') flowId: string) {
    this.logger.log(`Getting metrics for flow: ${flowId}`);
    return this.monitoringService.getFlowMetrics(flowId);
  }

  @Get('health')
  @ApiOperation({
    summary: 'Get overall system health',
    description: 'Returns overall system health status and key indicators',
  })
  @ApiResponse({
    status: 200,
    description: 'System health retrieved successfully',
  })
  async getSystemHealth() {
    this.logger.log('Getting system health status');
    return this.monitoringService.getSystemHealth();
  }
}
