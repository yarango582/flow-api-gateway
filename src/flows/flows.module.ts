import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FlowsController } from './flows.controller';
import { FlowsService } from './flows.service';
import { MessagingModule } from '../messaging/messaging.module';
import { ConfigModule as AppConfigModule } from '../config/config.module';

@Module({
  imports: [
    MessagingModule,
    HttpModule,
    AppConfigModule,
  ],
  controllers: [FlowsController],
  providers: [FlowsService],
})
export class FlowsModule {}
