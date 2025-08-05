import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
  constructor(private configService: ConfigService) {}

  // Server Configuration
  get port(): number {
    return this.configService.get<number>('PORT', 3001);
  }

  get nodeEnv(): string {
    return this.configService.get<string>('NODE_ENV', 'development');
  }

  get apiPrefix(): string {
    return this.configService.get<string>('API_PREFIX', 'api/v1');
  }

  // CORS Configuration
  get corsOrigins(): string[] {
    return this.configService
      .get<string>('CORS_ORIGINS', 'http://localhost:5173')
      .split(',');
  }

  // Database Configuration
  get databaseUrl(): string {
    return this.configService.get<string>(
      'DATABASE_URL',
      'postgresql://flow_user:flow_password@localhost:5433/flow_platform',
    );
  }

  get databaseConfig() {
    return {
      host: this.configService.get<string>('DATABASE_HOST', 'localhost'),
      port: this.configService.get<number>('DATABASE_PORT', 5433),
      username: this.configService.get<string>(
        'DATABASE_USERNAME',
        'flow_user',
      ),
      password: this.configService.get<string>(
        'DATABASE_PASSWORD',
        'flow_password',
      ),
      database: this.configService.get<string>(
        'DATABASE_NAME',
        'flow_platform',
      ),
      synchronize: this.configService.get<boolean>('DATABASE_SYNC', false),
      logging: this.configService.get<boolean>('DATABASE_LOGGING', false),
    };
  }

  // Redis Configuration
  get redisConfig() {
    return {
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6380),
      password: this.configService.get<string>('REDIS_PASSWORD', ''),
      db: this.configService.get<number>('REDIS_DB', 0),
    };
  }

  // RabbitMQ Configuration
  get rabbitmqUrl(): string {
    return this.configService.get<string>(
      'RABBITMQ_URL',
      'amqp://flow_user:flow_password@localhost:5672/flow_platform',
    );
  }

  get rabbitmqPrefetch(): number {
    return this.configService.get<number>('RABBITMQ_PREFETCH', 10);
  }

  get rabbitmqConfig() {
    return {
      host: this.configService.get<string>('RABBITMQ_HOST', 'localhost'),
      port: this.configService.get<number>('RABBITMQ_PORT', 5672),
      username: this.configService.get<string>(
        'RABBITMQ_USERNAME',
        'flow_user',
      ),
      password: this.configService.get<string>(
        'RABBITMQ_PASSWORD',
        'flow_password',
      ),
      vhost: this.configService.get<string>('RABBITMQ_VHOST', 'flow_platform'),
      exchange: this.configService.get<string>(
        'RABBITMQ_EXCHANGE',
        'flow_orchestration',
      ),
      prefetch: this.configService.get<number>('RABBITMQ_PREFETCH', 10),
    };
  }

  // WebSocket Configuration
  get wsPort(): number {
    return this.configService.get<number>('WS_PORT', 3002);
  }

  get wsCorsOrigins(): string[] {
    return this.configService
      .get<string>('WS_CORS_ORIGINS', 'http://localhost:5173')
      .split(',');
  }

  // Security Configuration
  get jwtSecret(): string {
    return this.configService.get<string>(
      'JWT_SECRET',
      'your_jwt_secret_key_here_change_in_production',
    );
  }

  get jwtExpiresIn(): string {
    return this.configService.get<string>('JWT_EXPIRES_IN', '1h');
  }

  // Monitoring Configuration
  get metricsEnabled(): boolean {
    return this.configService.get<boolean>('METRICS_ENABLED', true);
  }

  get metricsPort(): number {
    return this.configService.get<number>('METRICS_PORT', 9089);
  }

  get prometheusEndpoint(): string {
    return this.configService.get<string>('PROMETHEUS_ENDPOINT', '/metrics');
  }

  // Logging Configuration
  get logLevel(): string {
    return this.configService.get<string>('LOG_LEVEL', 'info');
  }

  get logFormat(): string {
    return this.configService.get<string>('LOG_FORMAT', 'json');
  }

  get prettyLogs(): boolean {
    return this.configService.get<boolean>('PRETTY_LOGS', true);
  }

  // Health Check Configuration
  get healthCheckTimeout(): number {
    return this.configService.get<number>('HEALTH_CHECK_TIMEOUT', 5000);
  }

  get healthCheckInterval(): number {
    return this.configService.get<number>('HEALTH_CHECK_INTERVAL', 30000);
  }

  // Rate Limiting Configuration
  get throttleConfig() {
    return {
      ttl: this.configService.get<number>('THROTTLE_TTL', 60000),
      limit: this.configService.get<number>('THROTTLE_LIMIT', 100),
    };
  }

  // External Services Configuration
  get orchestratorUrl(): string {
    return this.configService.get<string>(
      'ORCHESTRATOR_URL',
      'http://localhost:3003',
    );
  }

  get orchestratorTimeout(): number {
    return this.configService.get<number>('ORCHESTRATOR_TIMEOUT', 30000);
  }

  // Swagger Configuration
  get swaggerEnabled(): boolean {
    return this.configService.get<boolean>('SWAGGER_ENABLED', true);
  }

  get swaggerPath(): string {
    return this.configService.get<string>('SWAGGER_PATH', 'api/docs');
  }

  // Performance Configuration
  get requestTimeout(): number {
    return this.configService.get<number>('REQUEST_TIMEOUT', 30000);
  }

  get bodyLimit(): string {
    return this.configService.get<string>('BODY_LIMIT', '10mb');
  }

  get compressionEnabled(): boolean {
    return this.configService.get<boolean>('COMPRESSION_ENABLED', true);
  }

  // Development Configuration
  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get isDevelopment(): boolean {
    return this.nodeEnv === 'development';
  }

  get debugEnabled(): boolean {
    return this.configService.get<boolean>('DEBUG', false);
  }
}
