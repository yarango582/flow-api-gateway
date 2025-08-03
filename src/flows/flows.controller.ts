import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ValidationPipe,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { FlowsService } from './flows.service';
import { CreateFlowDto, UpdateFlowDto, FlowQueryDto } from './dto/index';

@ApiTags('Flows')
@Controller('flows')
export class FlowsController {
  constructor(private readonly flowsService: FlowsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new flow' })
  @ApiBody({ type: CreateFlowDto })
  @ApiResponse({ status: 201, description: 'Flow created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid flow data' })
  @ApiResponse({ status: 409, description: 'Flow already exists' })
  async createFlow(@Body(ValidationPipe) createFlowDto: CreateFlowDto) {
    return this.flowsService.createFlow(createFlowDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all flows with optional filtering' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['active', 'inactive', 'draft'],
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Flows retrieved successfully' })
  async getFlows(@Query() query: FlowQueryDto) {
    return this.flowsService.getFlows(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get flow by ID' })
  @ApiParam({ name: 'id', description: 'Flow UUID' })
  @ApiResponse({ status: 200, description: 'Flow found' })
  @ApiResponse({ status: 404, description: 'Flow not found' })
  async getFlowById(@Param('id', ParseUUIDPipe) id: string) {
    return this.flowsService.getFlowById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update flow by ID' })
  @ApiParam({ name: 'id', description: 'Flow UUID' })
  @ApiBody({ type: UpdateFlowDto })
  @ApiResponse({ status: 200, description: 'Flow updated successfully' })
  @ApiResponse({ status: 404, description: 'Flow not found' })
  @ApiResponse({ status: 400, description: 'Invalid flow data' })
  async updateFlow(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateFlowDto: UpdateFlowDto,
  ) {
    return this.flowsService.updateFlow(id, updateFlowDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete flow by ID' })
  @ApiParam({ name: 'id', description: 'Flow UUID' })
  @ApiResponse({ status: 204, description: 'Flow deleted successfully' })
  @ApiResponse({ status: 404, description: 'Flow not found' })
  async deleteFlow(@Param('id', ParseUUIDPipe) id: string) {
    return this.flowsService.deleteFlow(id);
  }

  @Post(':id/execute')
  @ApiOperation({ summary: 'Execute a flow' })
  @ApiParam({ name: 'id', description: 'Flow UUID' })
  @ApiResponse({ status: 200, description: 'Flow execution started' })
  @ApiResponse({ status: 404, description: 'Flow not found' })
  @ApiResponse({ status: 400, description: 'Flow cannot be executed' })
  async executeFlow(@Param('id', ParseUUIDPipe) id: string) {
    return this.flowsService.executeFlow(id);
  }

  @Post(':id/validate')
  @ApiOperation({ summary: 'Validate flow configuration' })
  @ApiParam({ name: 'id', description: 'Flow UUID' })
  @ApiResponse({ status: 200, description: 'Flow validation result' })
  @ApiResponse({ status: 404, description: 'Flow not found' })
  async validateFlow(@Param('id', ParseUUIDPipe) id: string) {
    return this.flowsService.validateFlow(id);
  }

  @Get(':id/status')
  @ApiOperation({ summary: 'Get flow execution status' })
  @ApiParam({ name: 'id', description: 'Flow UUID' })
  @ApiResponse({ status: 200, description: 'Flow status retrieved' })
  @ApiResponse({ status: 404, description: 'Flow not found' })
  async getFlowStatus(@Param('id', ParseUUIDPipe) id: string) {
    return this.flowsService.getFlowStatus(id);
  }
}
