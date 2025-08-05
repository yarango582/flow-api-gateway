import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FlowsModule } from './flows/flows.module';
import { CatalogModule } from './catalog/catalog.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { RealtimeModule } from './realtime/realtime.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { OrchestratorModule } from './orchestrator/orchestrator.module';
import { ConfigModule as AppConfigModule } from './config/config.module';
import { HealthModule } from './health/health.module';
import { MessagingModule } from './messaging/messaging.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000, // 1 second
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 10000, // 10 seconds
        limit: 100,
      },
      {
        name: 'long',
        ttl: 60000, // 1 minute
        limit: 1000,
      },
    ]),

    // Application modules
    FlowsModule,
    CatalogModule,
    MonitoringModule,
    RealtimeModule,
    SchedulerModule,
    OrchestratorModule,
    MessagingModule,
    AppConfigModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
