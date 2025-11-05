// Core type definitions for the Sales Rep App

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
  serverId?: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  price: number;
  category?: string;
  imageUrl?: string;
  stock: number;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
  serverId?: string;
}

export interface Visit {
  id: string;
  clientId: string;
  scheduledDate?: number;
  actualDate?: number;
  visitType: VisitType;
  status: VisitStatus;
  latitude?: number;
  longitude?: number;
  checkInTime?: number;
  checkOutTime?: number;
  notes?: string;
  outcome?: string;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
  serverId?: string;
}

export interface VisitProduct {
  id: string;
  visitId: string;
  productId: string;
  quantity: number;
  price: number;
  discount?: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface SyncQueue {
  id: string;
  entityType: EntityType;
  entityId: string;
  operation: SyncOperation;
  data: string; // JSON stringified data
  retryCount: number;
  createdAt: number;
  lastAttempt?: number;
}

// Enums
export enum SyncStatus {
  SYNCED = 'synced',
  PENDING = 'pending',
  CONFLICT = 'conflict',
  ERROR = 'error',
}

export enum VisitType {
  SCHEDULED = 'scheduled',
  UNSCHEDULED = 'unscheduled',
}

export enum VisitStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum EntityType {
  CLIENT = 'client',
  PRODUCT = 'product',
  VISIT = 'visit',
  VISIT_PRODUCT = 'visit_product',
}

export enum SyncOperation {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
}

// Form types
export interface ClientFormData {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

export interface ProductFormData {
  name: string;
  description?: string;
  sku?: string;
  price: number;
  category?: string;
  stock: number;
}

export interface VisitFormData {
  clientId: string;
  scheduledDate?: Date;
  visitType: VisitType;
  notes?: string;
}

// Navigation types
export type RootStackParamList = {
  MainTabs: undefined;
  ClientForm: { clientId?: string };
  ClientDetail: { clientId: string };
  ProductForm: { productId?: string };
  ProductDetail: { productId: string };
  VisitForm: { visitId?: string; clientId?: string };
  VisitDetail: { visitId: string };
  VisitCheckIn: { visitId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Clients: undefined;
  Products: undefined;
  Visits: undefined;
  Settings: undefined;
};

// API types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface SyncResponse {
  syncedCount: number;
  failedCount: number;
  conflicts: Array<{
    entityType: EntityType;
    entityId: string;
    localData: any;
    serverData: any;
  }>;
}

// Settings types
export interface AppSettings {
  serverUrl?: string;
  authToken?: string;
  syncInterval: number; // in minutes
  autoSync: boolean;
  locationTracking: boolean;
  biometricAuth: boolean;
}
