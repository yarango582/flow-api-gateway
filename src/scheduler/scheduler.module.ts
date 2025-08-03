import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SchedulerController } from './scheduler.controller';
import { SchedulerService } from './scheduler.service';
import { ConfigModule } from '../config/config.module';

@Module({
  imports: [HttpModule, ConfigModule],
  controllers: [SchedulerController],
  providers: [SchedulerService],
  exports: [SchedulerService],
})
export class SchedulerModule {}
