import { Injectable } from '@nestjs/common';
import {
  NodeRegistry,
  PostgreSQLQueryNode,
  MongoDBOperationsNode,
  DataFilterNode,
  FieldMapperNode,
} from '@flow-platform/node-core';

export interface NodeInfo {
  type: string;
  category: string;
  version: string;
  description?: string;
  inputs?: Record<string, any>;
  outputs?: Record<string, any>;
  config?: Record<string, any>;
}

@Injectable()
export class CatalogService {
  private nodeRegistry: NodeRegistry;

  constructor() {
    this.nodeRegistry = new NodeRegistry();
    // Initialize with available nodes from node-core
    this.initializeNodes();
  }

  async getAvailableNodes(): Promise<NodeInfo[]> {
    const availableTypes = this.nodeRegistry.getAvailableTypes();

    return availableTypes.map((type) => {
      const metadata = this.nodeRegistry.getNodeMetadata(type);
      return {
        type,
        category: metadata?.category || 'unknown',
        version: metadata?.version || '1.0.0',
        description: this.getNodeDescription(type),
        inputs: this.getNodeInputs(type),
        outputs: this.getNodeOutputs(type),
        config: this.getNodeConfig(type),
      };
    });
  }

  async getNodeByType(type: string): Promise<NodeInfo | null> {
    const metadata = this.nodeRegistry.getNodeMetadata(type);

    if (!metadata) {
      return null;
    }

    return {
      type,
      category: metadata.category,
      version: metadata.version,
      description: this.getNodeDescription(type),
      inputs: this.getNodeInputs(type),
      outputs: this.getNodeOutputs(type),
      config: this.getNodeConfig(type),
    };
  }

  async getNodesByCategory(category: string): Promise<NodeInfo[]> {
    const allNodes = await this.getAvailableNodes();
    return allNodes.filter((node) => node.category === category);
  }

  async getCategories(): Promise<string[]> {
    const allNodes = await this.getAvailableNodes();
    const categories = new Set(allNodes.map((node) => node.category));
    return Array.from(categories);
  }

  async validateNodeConfig(
    type: string,
    config: any,
  ): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const metadata = this.nodeRegistry.getNodeMetadata(type);

    if (!metadata) {
      return {
        isValid: false,
        errors: [`Node type '${type}' not found in registry`],
      };
    }

    try {
      // This would use the node's validation method
      // For now, we'll do basic validation
      const isValid = this.basicConfigValidation(type, config);

      return {
        isValid,
        errors: isValid ? [] : ['Invalid configuration provided'],
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [error.message],
      };
    }
  }

  private initializeNodes(): void {
    // Register all available nodes from node-core
    this.nodeRegistry.register(PostgreSQLQueryNode, 'postgresql-query');
    this.nodeRegistry.register(MongoDBOperationsNode, 'mongodb-operations');
    this.nodeRegistry.register(DataFilterNode, 'data-filter');
    this.nodeRegistry.register(FieldMapperNode, 'field-mapper');

    console.log(
      `Initialized node registry with ${this.nodeRegistry.getAvailableTypes().length} nodes`,
    );
  }

  private getNodeDescription(type: string): string {
    const metadata = this.nodeRegistry.getNodeMetadata(type);
    return metadata?.description || 'Node description not available';
  }

  private getNodeInputs(type: string): Record<string, any> {
    const metadata = this.nodeRegistry.getNodeMetadata(type);
    return (
      metadata?.inputs || {
        data: { type: 'any', required: true, description: 'Input data' },
      }
    );
  }

  private getNodeOutputs(type: string): Record<string, any> {
    const metadata = this.nodeRegistry.getNodeMetadata(type);
    return (
      metadata?.outputs || {
        result: { type: 'any', description: 'Processed output' },
      }
    );
  }

  private getNodeConfig(type: string): Record<string, any> {
    const metadata = this.nodeRegistry.getNodeMetadata(type);
    return metadata?.configuration || {};
  }

  private basicConfigValidation(type: string, config: any): boolean {
    const nodeConfig = this.getNodeConfig(type);

    // Check required fields
    for (const [key, field] of Object.entries(nodeConfig)) {
      if ((field as any).required && !(key in config)) {
        return false;
      }
    }

    return true;
  }
}
