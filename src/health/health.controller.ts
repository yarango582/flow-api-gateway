import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { HealthService, HealthStatus } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Get API Gateway health status' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  @ApiResponse({ status: 503, description: 'Service is unhealthy' })
  async getHealth(@Res() res: Response) {
    const healthStatus = await this.healthService.getHealthStatus();
    const statusCode =
      healthStatus.status === 'ok'
        ? HttpStatus.OK
        : HttpStatus.SERVICE_UNAVAILABLE;

    return res.status(statusCode).json(healthStatus);
  }

  @Get('ready')
  @ApiOperation({ summary: 'Get readiness probe status' })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  async getReadiness(@Res() res: Response) {
    const readinessStatus = await this.healthService.getReadinessStatus();
    const statusCode =
      readinessStatus.status === 'ok'
        ? HttpStatus.OK
        : HttpStatus.SERVICE_UNAVAILABLE;

    return res.status(statusCode).json(readinessStatus);
  }

  @Get('live')
  @ApiOperation({ summary: 'Get liveness probe status' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  getLiveness(): HealthStatus {
    return this.healthService.getLivenessStatus();
  }
}
