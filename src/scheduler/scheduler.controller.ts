import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import {
  SchedulerService,
  // ScheduledJob,
  CreateScheduleRequest,
} from './scheduler.service';

export interface UpdateScheduleRequest extends Partial<CreateScheduleRequest> {}

export interface ToggleScheduleRequest {
  enabled: boolean;
}

@ApiTags('Scheduler')
@Controller('scheduler')
export class SchedulerController {
  private readonly logger = new Logger(SchedulerController.name);

  constructor(private readonly schedulerService: SchedulerService) {}

  /**
   * Get all schedules
   * GET /api/v1/scheduler/schedules
   */
  @Get('schedules')
  async getAllSchedules(
    @Query('enabled') enabled?: string,
    @Query('priority') priority?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      this.logger.log('📋 Getting all schedules via proxy');

      const params: any = {};
      if (enabled !== undefined) params.enabled = enabled;
      if (priority !== undefined) params.priority = priority;
      if (page !== undefined) params.page = page;
      if (limit !== undefined) params.limit = limit;

      const result = await this.schedulerService.getSchedules(params);

      // Transform orchestrator response to unified format
      const pageNum = Number(page) || 1;
      const limitNum = Number(limit) || 20;

      return {
        data: result.jobs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: result.count,
          totalPages: Math.ceil(result.count / limitNum),
        },
      };
    } catch (error) {
      this.logger.error('❌ Failed to get schedules:', error.message);
      throw new HttpException(
        `Failed to get schedules: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get schedule by ID
   * GET /api/v1/scheduler/schedules/:id
   */
  @Get('schedules/:id')
  async getScheduleById(@Param('id') id: string) {
    try {
      this.logger.log(`📋 Getting schedule ${id} via proxy`);
      const result = await this.schedulerService.getSchedule(id);
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to get schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to get schedule: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Create new schedule
   * POST /api/v1/scheduler/schedules
   */
  @Post('schedules')
  async createSchedule(@Body() createScheduleDto: CreateScheduleRequest) {
    try {
      this.logger.log(
        `📝 Creating schedule '${createScheduleDto.name}' via proxy`,
      );
      const result =
        await this.schedulerService.createSchedule(createScheduleDto);
      return { data: result };
    } catch (error) {
      this.logger.error('❌ Failed to create schedule:', error.message);
      throw new HttpException(
        `Failed to create schedule: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Update schedule
   * PUT /api/v1/scheduler/schedules/:id
   */
  @Put('schedules/:id')
  async updateSchedule(
    @Param('id') id: string,
    @Body() updateScheduleDto: UpdateScheduleRequest,
  ) {
    try {
      this.logger.log(`📝 Updating schedule ${id} via proxy`);
      const result = await this.schedulerService.updateSchedule(
        id,
        updateScheduleDto,
      );
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to update schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to update schedule: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Delete schedule
   * DELETE /api/v1/scheduler/schedules/:id
   */
  @Delete('schedules/:id')
  async deleteSchedule(@Param('id') id: string) {
    try {
      this.logger.log(`🗑️ Deleting schedule ${id} via proxy`);
      const result = await this.schedulerService.deleteSchedule(id);
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to delete schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to delete schedule: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Toggle schedule enabled/disabled
   * PATCH /api/v1/scheduler/schedules/:id/toggle
   */
  @Patch('schedules/:id/toggle')
  async toggleSchedule(
    @Param('id') id: string,
    @Body() toggleDto: ToggleScheduleRequest,
  ) {
    try {
      this.logger.log(
        `🔄 Toggling schedule ${id} to ${toggleDto.enabled ? 'enabled' : 'disabled'} via proxy`,
      );
      const result = await this.schedulerService.toggleSchedule(
        id,
        toggleDto.enabled,
      );
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to toggle schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to toggle schedule: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Execute schedule manually
   * POST /api/v1/scheduler/schedules/:id/execute
   */
  @Post('schedules/:id/execute')
  async executeSchedule(@Param('id') id: string) {
    try {
      this.logger.log(`▶️ Executing schedule ${id} manually via proxy`);
      const result = await this.schedulerService.executeSchedule(id);
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to execute schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to execute schedule: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get schedule execution history
   * GET /api/v1/scheduler/schedules/:id/executions
   */
  @Get('schedules/:id/executions')
  async getScheduleExecutions(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      this.logger.log(`📊 Getting executions for schedule ${id} via proxy`);

      const params: any = {};
      if (page) params.page = page;
      if (limit) params.limit = limit;

      const result = await this.schedulerService.getScheduleExecutions(
        id,
        params,
      );

      // Transform to unified format
      const pageNum = Number(page) || 1;
      const limitNum = Number(limit) || 20;

      return {
        data: result.executions,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: result.count,
          totalPages: Math.ceil(result.count / limitNum),
        },
      };
    } catch (error) {
      this.logger.error(
        `❌ Failed to get executions for schedule ${id}:`,
        error.message,
      );
      throw new HttpException(
        `Failed to get schedule executions: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Enable schedule
   * POST /api/v1/scheduler/schedules/:id/enable
   */
  @Post('schedules/:id/enable')
  @ApiOperation({ summary: 'Enable a specific schedule' })
  @ApiParam({ name: 'id', description: 'Schedule UUID' })
  @ApiResponse({ status: 200, description: 'Schedule enabled successfully.' })
  @ApiResponse({ status: 404, description: 'Schedule not found.' })
  async enableSchedule(@Param('id') id: string) {
    try {
      this.logger.log(`📋 Enabling schedule ${id} via proxy`);
      const result = await this.schedulerService.enableSchedule(id);
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to enable schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to enable schedule: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Disable schedule
   * POST /api/v1/scheduler/schedules/:id/disable
   */
  @Post('schedules/:id/disable')
  async disableSchedule(@Param('id') id: string) {
    try {
      this.logger.log(`📋 Disabling schedule ${id} via proxy`);
      const result = await this.schedulerService.disableSchedule(id);
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to disable schedule ${id}:`, error.message);
      throw new HttpException(
        `Failed to disable schedule: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Bulk enable schedules
   * POST /api/v1/scheduler/schedules/bulk/enable
   */
  @Post('schedules/bulk/enable')
  async bulkEnableSchedules(@Body() body: { scheduleIds: string[] }) {
    try {
      this.logger.log(
        `📋 Bulk enabling ${body.scheduleIds.length} schedules via proxy`,
      );
      const result = await this.schedulerService.bulkEnableSchedules(
        body.scheduleIds,
      );
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to bulk enable schedules:`, error.message);
      throw new HttpException(
        `Failed to bulk enable schedules: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Bulk disable schedules
   * POST /api/v1/scheduler/schedules/bulk/disable
   */
  @Post('schedules/bulk/disable')
  async bulkDisableSchedules(@Body() body: { scheduleIds: string[] }) {
    try {
      this.logger.log(
        `📋 Bulk disabling ${body.scheduleIds.length} schedules via proxy`,
      );
      const result = await this.schedulerService.bulkDisableSchedules(
        body.scheduleIds,
      );
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to bulk disable schedules:`, error.message);
      throw new HttpException(
        `Failed to bulk disable schedules: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get all executions
   * GET /api/v1/scheduler/executions
   */
  @Get('executions')
  async getExecutions(
    @Query('status') status?: string,
    @Query('flowId') flowId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      this.logger.log('📋 Getting all executions via proxy');

      const params: any = {};
      if (status) params.status = status;
      if (flowId) params.flowId = flowId;
      if (page) params.page = page;
      if (limit) params.limit = limit;

      const result = await this.schedulerService.getExecutions(params);
      return { data: result };
    } catch (error) {
      this.logger.error('❌ Failed to get executions:', error.message);
      throw new HttpException(
        `Failed to get executions: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get execution details
   * GET /api/v1/scheduler/executions/:id
   */
  @Get('executions/:id')
  async getExecutionDetails(@Param('id') id: string) {
    try {
      this.logger.log(`📋 Getting execution ${id} details via proxy`);
      const result = await this.schedulerService.getExecutionDetails(id);
      return { data: result };
    } catch (error) {
      this.logger.error(
        `❌ Failed to get execution ${id} details:`,
        error.message,
      );
      throw new HttpException(
        `Failed to get execution details: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Get execution logs
   * GET /api/v1/scheduler/executions/:id/logs
   */
  @Get('executions/:id/logs')
  async getExecutionLogs(
    @Param('id') id: string,
    @Query('level') level?: string,
    @Query('nodeId') nodeId?: string,
    @Query('startTime') startTime?: string,
    @Query('endTime') endTime?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      this.logger.log(`📋 Getting execution ${id} logs via proxy`);

      const params: any = {};
      if (level) params.level = level;
      if (nodeId) params.nodeId = nodeId;
      if (startTime) params.startTime = startTime;
      if (endTime) params.endTime = endTime;
      if (limit) params.limit = limit;

      const result = await this.schedulerService.getExecutionLogs(id, params);
      return { data: result };
    } catch (error) {
      this.logger.error(
        `❌ Failed to get execution ${id} logs:`,
        error.message,
      );
      throw new HttpException(
        `Failed to get execution logs: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Retry execution
   * POST /api/v1/scheduler/executions/:id/retry
   */
  @Post('executions/:id/retry')
  async retryExecution(@Param('id') id: string) {
    try {
      this.logger.log(`📋 Retrying execution ${id} via proxy`);
      const result = await this.schedulerService.retryExecution(id);
      return { data: result };
    } catch (error) {
      this.logger.error(`❌ Failed to retry execution ${id}:`, error.message);
      throw new HttpException(
        `Failed to retry execution: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Cancel execution
   * POST /api/v1/scheduler/executions/:id/cancel
   */
  @Post('executions/:id/cancel')
  async cancelExecution(@Param('id') id: string) {
    try {
      this.logger.log(`📋 Cancelling execution ${id} via proxy`);
      await this.schedulerService.cancelExecution(id);
      return { message: 'Execution cancelled successfully' };
    } catch (error) {
      this.logger.error(`❌ Failed to cancel execution ${id}:`, error.message);
      throw new HttpException(
        `Failed to cancel execution: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Execute flow manually
   * POST /api/v1/scheduler/executions
   */
  @Post('executions')
  async executeFlowManually(
    @Body() body: { flowId: string; metadata?: Record<string, any> },
  ) {
    try {
      this.logger.log(`📋 Executing flow ${body.flowId} manually via proxy`);
      const result = await this.schedulerService.executeFlowManually(
        body.flowId,
        body.metadata,
      );
      return { data: result };
    } catch (error) {
      this.logger.error(
        `❌ Failed to execute flow ${body.flowId} manually:`,
        error.message,
      );
      throw new HttpException(
        `Failed to execute flow manually: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get job statistics
   * GET /api/v1/scheduler/jobs/stats
   */
  @Get('jobs/stats')
  async getJobStats() {
    try {
      this.logger.log('📋 Getting job statistics via proxy');
      const result = await this.schedulerService.getJobStats();
      return { data: result };
    } catch (error) {
      this.logger.error('❌ Failed to get job statistics:', error.message);
      throw new HttpException(
        `Failed to get job statistics: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
