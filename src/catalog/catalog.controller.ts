import { Controller, Get, Post, Body, Param, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CatalogService, NodeInfo } from './catalog.service';

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController {
  private readonly logger = new Logger(CatalogController.name);

  constructor(private readonly catalogService: CatalogService) {}

  @Get('metadata')
  @ApiOperation({
    summary: 'Get all node metadata from node-core registry',
    description:
      'Returns complete node definitions with full metadata from node-core library',
  })
  @ApiResponse({
    status: 200,
    description: 'Node metadata retrieved successfully',
  })
  async getNodeMetadata(): Promise<{ data: NodeInfo[] }> {
    this.logger.log('Getting all node metadata from node-core registry');
    const nodes = await this.catalogService.getAvailableNodes();
    return { data: nodes };
  }

  @Get('nodes')
  @ApiOperation({
    summary: 'Get all available nodes from node-core registry',
    description:
      'Returns all nodes available in the node-core library registry',
  })
  @ApiResponse({
    status: 200,
    description: 'Available nodes retrieved successfully',
  })
  async getAvailableNodes(): Promise<NodeInfo[]> {
    this.logger.log('Getting all available nodes from node-core registry');
    return this.catalogService.getAvailableNodes();
  }

  @Get('nodes/:type')
  @ApiOperation({
    summary: 'Get node by type',
    description: 'Returns detailed information about a specific node type',
  })
  @ApiParam({ name: 'type', description: 'Node type identifier' })
  @ApiResponse({
    status: 200,
    description: 'Node information retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Node type not found',
  })
  async getNodeByType(@Param('type') type: string): Promise<NodeInfo> {
    this.logger.log(`Getting node information for type: ${type}`);
    const node = await this.catalogService.getNodeByType(type);
    if (!node) {
      throw new Error(`Node type '${type}' not found`);
    }
    return node;
  }

  @Get('categories')
  @ApiOperation({
    summary: 'Get all node categories',
    description: 'Returns all available node categories',
  })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
  })
  async getCategories(): Promise<string[]> {
    this.logger.log('Getting all node categories');
    const categories = await this.catalogService.getCategories();
    return categories.sort();
  }

  @Get('categories/:category/nodes')
  @ApiOperation({
    summary: 'Get nodes by category',
    description: 'Returns all nodes in a specific category',
  })
  @ApiParam({ name: 'category', description: 'Node category' })
  @ApiResponse({
    status: 200,
    description: 'Nodes in category retrieved successfully',
  })
  async getNodesByCategory(
    @Param('category') category: string,
  ): Promise<NodeInfo[]> {
    this.logger.log(`Getting nodes for category: ${category}`);
    return this.catalogService.getNodesByCategory(category);
  }

  @Post('validate')
  @ApiOperation({
    summary: 'Validate node configuration',
    description: 'Validates a node configuration against its schema',
  })
  @ApiResponse({
    status: 200,
    description: 'Validation completed',
  })
  async validateNodeConfig(
    @Body()
    body: {
      type: string;
      config: any;
    },
  ): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    this.logger.log(`Validating config for node type: ${body.type}`);
    return this.catalogService.validateNodeConfig(body.type, body.config);
  }
}
