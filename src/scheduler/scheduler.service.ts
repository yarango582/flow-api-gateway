import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AppConfigService } from '../config/app-config.service';
import { firstValueFrom } from 'rxjs';

export interface ScheduledJob {
  id: string;
  name: string;
  flowId: string;
  cronExpression: string;
  timezone: string;
  enabled: boolean;
  priority: 'high' | 'normal' | 'low';
  flowData: any;
  inputs?: Record<string, any>;
  metadata: {
    createdBy?: string;
    createdAt: Date;
    lastExecution?: Date;
    nextExecution?: Date;
    executionCount: number;
    failureCount: number;
  };
  retryPolicy: {
    maxRetries: number;
    retryDelay: number;
    exponentialBackoff: boolean;
  };
}

export interface JobExecutionResult {
  jobId: string;
  executionId: string;
  status: 'success' | 'failed' | 'timeout';
  startTime: Date;
  endTime?: Date;
  error?: string;
  taskId?: string;
}

export interface CreateScheduleRequest {
  name: string;
  flowId: string;
  cronExpression: string;
  timezone: string;
  enabled: boolean;
  priority: 'high' | 'normal' | 'low';
  flowData: any;
  inputs?: Record<string, any>;
  retryPolicy: {
    maxRetries: number;
    retryDelay: number;
    exponentialBackoff: boolean;
  };
}

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);
  private readonly orchestratorBaseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: AppConfigService,
  ) {
    this.orchestratorBaseUrl = this.configService.orchestratorUrl;
  }

  /**
   * Get all scheduled jobs (proxy to orchestrator /jobs)
   */
  async getSchedules(
    params?: any,
  ): Promise<{ jobs: ScheduledJob[]; count: number }> {
    try {
      this.logger.debug(
        '🔄 Proxying GET /scheduler/schedules to orchestrator /jobs',
      );

      const response = await firstValueFrom(
        this.httpService.get(`${this.orchestratorBaseUrl}/jobs`, {
          params,
          timeout: this.configService.orchestratorTimeout,
        }),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to fetch schedules from orchestrator:',
        error.message,
      );
      throw new Error(`Failed to fetch schedules: ${error.message}`);
    }
  }

  /**
   * Get schedule by ID (proxy to orchestrator /jobs/:id)
   */
  async getSchedule(id: string): Promise<ScheduledJob> {
    try {
      this.logger.debug(
        `🔄 Proxying GET /scheduler/schedules/${id} to orchestrator /jobs/${id}`,
      );

      const response = await firstValueFrom(
        this.httpService.get(`${this.orchestratorBaseUrl}/jobs/${id}`, {
          timeout: this.configService.orchestratorTimeout,
        }),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to fetch schedule ${id} from orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to fetch schedule: ${error.message}`);
    }
  }

  /**
   * Create new schedule (proxy to orchestrator POST /jobs)
   */
  async createSchedule(
    schedule: CreateScheduleRequest,
  ): Promise<{ jobId: string; message: string }> {
    try {
      this.logger.debug(
        '🔄 Proxying POST /scheduler/schedules to orchestrator /jobs',
      );

      const response = await firstValueFrom(
        this.httpService.post(`${this.orchestratorBaseUrl}/jobs`, schedule, {
          timeout: this.configService.orchestratorTimeout,
        }),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to create schedule in orchestrator:',
        error.message,
      );
      throw new Error(`Failed to create schedule: ${error.message}`);
    }
  }

  /**
   * Update schedule (proxy to orchestrator PUT /jobs/:id)
   */
  async updateSchedule(
    id: string,
    schedule: Partial<CreateScheduleRequest>,
  ): Promise<{ message: string }> {
    try {
      this.logger.debug(
        `🔄 Proxying PUT /scheduler/schedules/${id} to orchestrator /jobs/${id}`,
      );

      const response = await firstValueFrom(
        this.httpService.put(
          `${this.orchestratorBaseUrl}/jobs/${id}`,
          schedule,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to update schedule ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to update schedule: ${error.message}`);
    }
  }

  /**
   * Delete schedule (proxy to orchestrator DELETE /jobs/:id)
   */
  async deleteSchedule(id: string): Promise<{ message: string }> {
    try {
      this.logger.debug(
        `🔄 Proxying DELETE /scheduler/schedules/${id} to orchestrator /jobs/${id}`,
      );

      const response = await firstValueFrom(
        this.httpService.delete(`${this.orchestratorBaseUrl}/jobs/${id}`, {
          timeout: this.configService.orchestratorTimeout,
        }),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to delete schedule ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to delete schedule: ${error.message}`);
    }
  }

  /**
   * Toggle schedule enabled/disabled (proxy to orchestrator PATCH /jobs/:id/toggle)
   */
  async toggleSchedule(
    id: string,
    enabled: boolean,
  ): Promise<{ message: string }> {
    try {
      this.logger.debug(
        `🔄 Proxying PATCH /scheduler/schedules/${id}/toggle to orchestrator /jobs/${id}/toggle`,
      );

      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.orchestratorBaseUrl}/jobs/${id}/toggle`,
          { enabled },
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to toggle schedule ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to toggle schedule: ${error.message}`);
    }
  }

  /**
   * Execute schedule manually (proxy to orchestrator POST /jobs/:id/execute)
   */
  async executeSchedule(
    id: string,
  ): Promise<{ executionId: string; message: string }> {
    try {
      this.logger.debug(
        `🔄 Proxying POST /scheduler/schedules/${id}/execute to orchestrator /jobs/${id}/execute`,
      );

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.orchestratorBaseUrl}/jobs/${id}/execute`,
          {},
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to execute schedule ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to execute schedule: ${error.message}`);
    }
  }

  /**
   * Get schedule execution history (proxy to orchestrator GET /jobs/:id/executions)
   */
  async getScheduleExecutions(
    id: string,
    params?: { page?: string; limit?: string },
  ): Promise<{ executions: JobExecutionResult[]; count: number }> {
    try {
      this.logger.debug(
        `🔄 Proxying GET /scheduler/schedules/${id}/executions to orchestrator /jobs/${id}/executions`,
      );

      const queryParams: any = {};
      if (params?.limit) queryParams.limit = params.limit;
      if (params?.page) queryParams.page = params.page;

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/jobs/${id}/executions`,
          {
            params: queryParams,
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to get schedule executions ${id} from orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to get schedule executions: ${error.message}`);
    }
  }
}
