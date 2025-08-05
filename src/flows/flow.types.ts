import { FlowExecutionMessage } from 'flow-platform-node-core';

/**
 * Flow Types - Using node-core library as foundation
 * Centralizes flow-related types to avoid duplication
 */

export enum FlowStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

// Re-exporting from node-core to ensure consistency
export type FlowNode = FlowExecutionMessage['flowData']['nodes'][0];
export type FlowConnection = FlowExecutionMessage['flowData']['connections'][0];

/**
 * Base Flow interface for API Gateway context.
 * It represents the data structure stored and managed by the gateway.
 */
export interface Flow {
  id: string;
  name: string;
  description?: string;
  status: FlowStatus;
  version: number;
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

export interface FlowSummary {
  id: string;
  name: string;
  description?: string;
  status: FlowStatus;
  version: number;
  nodeCount: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

// This type is for API responses to ensure dates are strings
export interface FlowSummaryResponse {
  id: string;
  name: string;
  description?: string;
  status: FlowStatus;
  version: number;
  nodeCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface CreateFlowRequest {
  name: string;
  description?: string;
  status: FlowStatus;
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, any>;
}

export interface UpdateFlowRequest {
  name?: string;
  description?: string;
  status?: FlowStatus;
  nodes?: FlowNode[];
  connections?: FlowConnection[];
  metadata?: Record<string, any>;
}

export interface FlowQueryParams {
  page?: number;
  limit?: number;
  status?: FlowStatus;
  search?: string;
}

export interface PaginatedFlowsResponse {
  data: FlowSummaryResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
