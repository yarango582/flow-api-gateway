import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AppConfigService } from '../config/app-config.service';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class OrchestratorService {
  private readonly logger = new Logger(OrchestratorService.name);
  private readonly orchestratorBaseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: AppConfigService,
  ) {
    this.orchestratorBaseUrl = this.configService.orchestratorUrl;
  }

  /**
   * Get orchestrator health status
   */
  async getHealth(): Promise<any> {
    try {
      this.logger.debug(
        '🔄 Proxying GET /orchestrator/health to orchestrator /api/v1/orchestrator/health',
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/orchestrator/health`,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to fetch health from orchestrator:',
        error.message,
      );
      throw new Error(`Failed to fetch health: ${error.message}`);
    }
  }

  /**
   * Get orchestrator metrics
   */
  async getMetrics(): Promise<any> {
    try {
      this.logger.debug(
        '🔄 Proxying GET /orchestrator/metrics to orchestrator /api/v1/orchestrator/metrics',
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/orchestrator/metrics`,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to fetch metrics from orchestrator:',
        error.message,
      );
      throw new Error(`Failed to fetch metrics: ${error.message}`);
    }
  }

  /**
   * Get orchestrator status
   */
  async getStatus(): Promise<any> {
    try {
      this.logger.debug(
        '🔄 Proxying GET /orchestrator/status to orchestrator /api/v1/orchestrator/status',
      );

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.orchestratorBaseUrl}/api/v1/orchestrator/status`,
          {
            timeout: this.configService.orchestratorTimeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        '❌ Failed to fetch status from orchestrator:',
        error.message,
      );
      throw new Error(`Failed to fetch status: ${error.message}`);
    }
  }
}
