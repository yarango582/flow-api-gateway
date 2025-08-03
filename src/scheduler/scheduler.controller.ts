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
import {
  SchedulerService,
  ScheduledJob,
  CreateScheduleRequest,
} from './scheduler.service';

export interface UpdateScheduleRequest extends Partial<CreateScheduleRequest> {}

export interface ToggleScheduleRequest {
  enabled: boolean;
}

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
  ): Promise<{ jobs: ScheduledJob[]; count: number }> {
    try {
      this.logger.log('📋 Getting all schedules via proxy');

      const params: any = {};
      if (enabled !== undefined) params.enabled = enabled;
      if (priority !== undefined) params.priority = priority;
      if (page !== undefined) params.page = page;
      if (limit !== undefined) params.limit = limit;

      return await this.schedulerService.getSchedules(params);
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
  async getScheduleById(@Param('id') id: string): Promise<ScheduledJob> {
    try {
      this.logger.log(`📋 Getting schedule ${id} via proxy`);
      return await this.schedulerService.getSchedule(id);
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
  async createSchedule(
    @Body() createScheduleDto: CreateScheduleRequest,
  ): Promise<{ jobId: string; message: string }> {
    try {
      this.logger.log(
        `📝 Creating schedule '${createScheduleDto.name}' via proxy`,
      );
      return await this.schedulerService.createSchedule(createScheduleDto);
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
  ): Promise<{ message: string }> {
    try {
      this.logger.log(`📝 Updating schedule ${id} via proxy`);
      return await this.schedulerService.updateSchedule(id, updateScheduleDto);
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
  async deleteSchedule(@Param('id') id: string): Promise<{ message: string }> {
    try {
      this.logger.log(`🗑️ Deleting schedule ${id} via proxy`);
      return await this.schedulerService.deleteSchedule(id);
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
  ): Promise<{ message: string }> {
    try {
      this.logger.log(
        `🔄 Toggling schedule ${id} to ${toggleDto.enabled ? 'enabled' : 'disabled'} via proxy`,
      );
      return await this.schedulerService.toggleSchedule(id, toggleDto.enabled);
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
  async executeSchedule(
    @Param('id') id: string,
  ): Promise<{ executionId: string; message: string }> {
    try {
      this.logger.log(`▶️ Executing schedule ${id} manually via proxy`);
      return await this.schedulerService.executeSchedule(id);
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
  ): Promise<{ executions: any[]; count: number }> {
    try {
      this.logger.log(`📊 Getting executions for schedule ${id} via proxy`);

      const params: any = {};
      if (page) params.page = page;
      if (limit) params.limit = limit;

      return await this.schedulerService.getScheduleExecutions(id, params);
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
}
