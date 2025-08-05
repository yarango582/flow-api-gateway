import {
  Controller,
  Get,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';

@Controller('orchestrator')
export class OrchestratorController {
  private readonly logger = new Logger(OrchestratorController.name);

  constructor(private readonly orchestratorService: OrchestratorService) {}

  /**
   * Get orchestrator health status
   * GET /api/v1/orchestrator/health
   */
  @Get('health')
  async getHealth(): Promise<any> {
    try {
      this.logger.log('🩺 Getting orchestrator health status via proxy');
      return await this.orchestratorService.getHealth();
    } catch (error) {
      this.logger.error('❌ Failed to get orchestrator health:', error.message);
      throw new HttpException(
        `Failed to get orchestrator health: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get orchestrator metrics
   * GET /api/v1/orchestrator/metrics
   */
  @Get('metrics')
  async getMetrics(): Promise<any> {
    try {
      this.logger.log('📊 Getting orchestrator metrics via proxy');
      return await this.orchestratorService.getMetrics();
    } catch (error) {
      this.logger.error(
        '❌ Failed to get orchestrator metrics:',
        error.message,
      );
      throw new HttpException(
        `Failed to get orchestrator metrics: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get orchestrator status
   * GET /api/v1/orchestrator/status
   */
  @Get('status')
  async getStatus(): Promise<any> {
    try {
      this.logger.log('📊 Getting orchestrator status via proxy');
      return await this.orchestratorService.getStatus();
    } catch (error) {
      this.logger.error('❌ Failed to get orchestrator status:', error.message);
      throw new HttpException(
        `Failed to get orchestrator status: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
