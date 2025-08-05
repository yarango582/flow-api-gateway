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
        this.httpService.get(`${this.orchestratorBaseUrl}/api/v1/jobs`, {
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
        this.httpService.get(`${this.orchestratorBaseUrl}/api/v1/jobs/${id}`, {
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
        this.httpService.post(
          `${this.orchestratorBaseUrl}/api/v1/jobs`,
          schedule,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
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
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}`,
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
        this.httpService.delete(
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}`,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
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
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}/toggle`,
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
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}/execute`,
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
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}/executions`,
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

  /**
   * Enable schedule (proxy to orchestrator PUT /jobs/:id/toggle)
   */
  async enableSchedule(id: string): Promise<ScheduledJob> {
    try {
      this.logger.debug(
        `🔄 Proxying POST /scheduler/schedules/${id}/enable to orchestrator PUT /jobs/${id}/toggle`,
      );

      const response = await firstValueFrom(
        this.httpService.put(
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}/toggle`,
          { enabled: true },
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to enable schedule ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to enable schedule: ${error.message}`);
    }
  }

  /**
   * Disable schedule (proxy to orchestrator PUT /jobs/:id/toggle)
   */
  async disableSchedule(id: string): Promise<ScheduledJob> {
    try {
      this.logger.debug(
        `🔄 Proxying POST /scheduler/schedules/${id}/disable to orchestrator PUT /jobs/${id}/toggle`,
      );

      const response = await firstValueFrom(
        this.httpService.put(
          `${this.orchestratorBaseUrl}/api/v1/jobs/${id}/toggle`,
          { enabled: false },
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to disable schedule ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to disable schedule: ${error.message}`);
    }
  }

  /**
   * Get all executions (proxy to orchestrator /jobs/executions)
   */
  async getExecutions(
    params?: any,
  ): Promise<{ executions: any[]; pagination: any }> {
    try {
      this.logger.debug(
        '🔄 Proxying GET /scheduler/executions to orchestrator /jobs/executions',
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/jobs/executions`,
          {
            params,
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to fetch executions from orchestrator:',
        error.message,
      );
      throw new Error(`Failed to fetch executions: ${error.message}`);
    }
  }

  /**
   * Get execution details (proxy to orchestrator /jobs/executions/:id)
   */
  async getExecutionDetails(id: string): Promise<any> {
    try {
      this.logger.debug(
        `🔄 Proxying GET /scheduler/executions/${id} to orchestrator /jobs/executions/${id}`,
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/jobs/executions/${id}`,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to fetch execution ${id} from orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to fetch execution: ${error.message}`);
    }
  }

  /**
   * Get execution logs (proxy to orchestrator /jobs/executions/:id/logs)
   */
  async getExecutionLogs(id: string, params?: any): Promise<any[]> {
    try {
      this.logger.debug(
        `🔄 Proxying GET /scheduler/executions/${id}/logs to orchestrator /jobs/executions/${id}/logs`,
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/jobs/executions/${id}/logs`,
          {
            params,
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to fetch execution logs ${id} from orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to fetch execution logs: ${error.message}`);
    }
  }

  /**
   * Retry execution (proxy to orchestrator POST /jobs/executions/:id/retry)
   */
  async retryExecution(
    id: string,
  ): Promise<{ executionId: string; message: string }> {
    try {
      this.logger.debug(
        `🔄 Proxying POST /scheduler/executions/${id}/retry to orchestrator POST /jobs/executions/${id}/retry`,
      );

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.orchestratorBaseUrl}/api/v1/jobs/executions/${id}/retry`,
          {},
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to retry execution ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to retry execution: ${error.message}`);
    }
  }

  /**
   * Cancel execution (proxy to orchestrator POST /jobs/executions/:id/cancel)
   */
  async cancelExecution(id: string): Promise<void> {
    try {
      this.logger.debug(
        `🔄 Proxying POST /scheduler/executions/${id}/cancel to orchestrator POST /jobs/executions/${id}/cancel`,
      );

      await firstValueFrom(
        this.httpService.post(
          `${this.orchestratorBaseUrl}/api/v1/jobs/executions/${id}/cancel`,
          {},
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );
    } catch (error) {
      this.logger.error(
        `❌ Failed to cancel execution ${id} in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to cancel execution: ${error.message}`);
    }
  }

  /**
   * Execute flow manually (proxy to orchestrator POST /jobs/execute)
   */
  async executeFlowManually(
    flowId: string,
    metadata?: Record<string, any>,
  ): Promise<{ executionId: string }> {
    try {
      this.logger.debug(
        `🔄 Proxying POST /scheduler/executions to orchestrator POST /jobs/execute`,
      );

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.orchestratorBaseUrl}/api/v1/jobs/execute`,
          { flowId, metadata },
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Failed to execute flow ${flowId} manually in orchestrator:`,
        error.message,
      );
      throw new Error(`Failed to execute flow manually: ${error.message}`);
    }
  }

  /**
   * Get job statistics (proxy to orchestrator GET /statistics/overview)
   */
  async getJobStats(): Promise<any> {
    try {
      this.logger.debug(
        '🔄 Proxying GET /scheduler/jobs/stats to orchestrator GET /statistics/overview',
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/statistics/overview`,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to fetch job stats from orchestrator:',
        error.message,
      );
      throw new Error(`Failed to fetch job stats: ${error.message}`);
    }
  }

  /**
   * Bulk enable schedules (proxy to orchestrator)
   */
  async bulkEnableSchedules(scheduleIds: string[]): Promise<any> {
    try {
      this.logger.debug(
        '🔄 Proxying POST /scheduler/schedules/bulk/enable to orchestrator',
      );

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.orchestratorBaseUrl}/api/v1/jobs/bulk/enable`,
          { scheduleIds },
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to bulk enable schedules in orchestrator:',
        error.message,
      );
      throw new Error(`Failed to bulk enable schedules: ${error.message}`);
    }
  }

  /**
   * Bulk disable schedules (proxy to orchestrator)
   */
  async bulkDisableSchedules(scheduleIds: string[]): Promise<any> {
    try {
      this.logger.debug(
        '🔄 Proxying POST /scheduler/schedules/bulk/disable to orchestrator',
      );

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.orchestratorBaseUrl}/api/v1/jobs/bulk/disable`,
          { scheduleIds },
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to bulk disable schedules in orchestrator:',
        error.message,
      );
      throw new Error(`Failed to bulk disable schedules: ${error.message}`);
    }
  }
}
