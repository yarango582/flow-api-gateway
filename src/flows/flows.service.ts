import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { MessagingService } from '../messaging/messaging.service';
import { AppConfigService } from '../config/app-config.service';
import { CreateFlowDto, UpdateFlowDto, FlowQueryDto } from './dto';

@Injectable()
export class FlowsService {
  private readonly logger = new Logger(FlowsService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly messagingService: MessagingService,
    private readonly configService: AppConfigService,
  ) {}

  async createFlow(createFlowDto: CreateFlowDto) {
    this.logger.log('Proxying create flow to orchestrator');

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.post(`${orchestratorUrl}/api/v1/flows`, createFlowDto),
    );

    return response.data;
  }

  async getFlows(query: FlowQueryDto) {
    this.logger.log('Proxying get flows to orchestrator');

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.get(`${orchestratorUrl}/api/v1/flows`, {
        params: query,
      }),
    );

    return response.data;
  }

  async getFlowById(id: string) {
    this.logger.log(`Proxying get flow ${id} to orchestrator`);

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.get(`${orchestratorUrl}/api/v1/flows/${id}`),
    );

    return response.data;
  }

  async updateFlow(id: string, updateFlowDto: UpdateFlowDto) {
    this.logger.log(`Proxying update flow ${id} to orchestrator`);

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.put(
        `${orchestratorUrl}/api/v1/flows/${id}`,
        updateFlowDto,
      ),
    );

    return response.data;
  }

  async deleteFlow(id: string) {
    this.logger.log(`Proxying delete flow ${id} to orchestrator`);

    const orchestratorUrl = this.configService.orchestratorUrl;
    await firstValueFrom(
      this.httpService.delete(`${orchestratorUrl}/api/v1/flows/${id}`),
    );

    return { success: true };
  }

  async executeFlow(id: string, inputs: Record<string, any>) {
    this.logger.log(`Proxying execute flow ${id} to orchestrator`);

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.post(
        `${orchestratorUrl}/api/v1/flows/${id}/execute`,
        inputs,
      ),
    );

    return response.data;
  }

  async validateFlow(id: string) {
    this.logger.log(`Proxying validate flow ${id} to orchestrator`);

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.post(`${orchestratorUrl}/api/v1/flows/${id}/validate`),
    );

    return response.data;
  }

  async getFlowVersions(id: string) {
    this.logger.log(`Proxying get flow versions ${id} to orchestrator`);

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.get(`${orchestratorUrl}/api/v1/flows/${id}/versions`),
    );

    return response.data;
  }

  async rollbackFlow(id: string, version: number) {
    this.logger.log(
      `Proxying rollback flow ${id} to version ${version} to orchestrator`,
    );

    const orchestratorUrl = this.configService.orchestratorUrl;
    const response = await firstValueFrom(
      this.httpService.post(
        `${orchestratorUrl}/api/v1/flows/${id}/versions/${version}/rollback`,
      ),
    );

    return response.data;
  }
}
