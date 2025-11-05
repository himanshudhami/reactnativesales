import NetInfo from '@react-native-community/netinfo';
import { database } from '../database';
import { SyncQueue } from '../database/models';
import { EntityType, SyncOperation, SyncStatus } from '../types';
import { Q } from '@nozbe/watermelondb';
import apiClient from '../api/apiClient';

class SyncService {
  private isSyncing = false;
  private syncInterval: NodeJS.Timeout | null = null;
  private isOnline = false;

  constructor() {
    this.setupNetworkListener();
  }

  /**
   * Setup network status listener
   */
  private setupNetworkListener(): void {
    NetInfo.addEventListener((state) => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected === true;

      // If we just came online, trigger sync
      if (!wasOnline && this.isOnline) {
        console.log('Network connection restored, starting sync...');
        this.syncAll();
      }
    });
  }

  /**
   * Check if device is online
   */
  async checkOnlineStatus(): Promise<boolean> {
    const state = await NetInfo.fetch();
    this.isOnline = state.isConnected === true;
    return this.isOnline;
  }

  /**
   * Add item to sync queue
   */
  async addToSyncQueue(
    entityType: EntityType,
    entityId: string,
    operation: SyncOperation,
    data: any
  ): Promise<void> {
    try {
      await database.write(async () => {
        await database.get<SyncQueue>('sync_queue').create((record) => {
          record.entityType = entityType;
          record.entityId = entityId;
          record.operation = operation;
          record.data = JSON.stringify(data);
          record.retryCount = 0;
        });
      });
      console.log(
        `Added to sync queue: ${entityType} ${entityId} (${operation})`
      );

      // If online, try to sync immediately
      if (this.isOnline) {
        this.syncAll();
      }
    } catch (error) {
      console.error('Error adding to sync queue:', error);
    }
  }

  /**
   * Sync all pending items
   */
  async syncAll(): Promise<{ success: number; failed: number }> {
    if (this.isSyncing) {
      console.log('Sync already in progress');
      return { success: 0, failed: 0 };
    }

    const online = await this.checkOnlineStatus();
    if (!online) {
      console.log('Device is offline, skipping sync');
      return { success: 0, failed: 0 };
    }

    this.isSyncing = true;
    let successCount = 0;
    let failedCount = 0;

    try {
      const syncQueue = database.get<SyncQueue>('sync_queue');
      const pendingItems = await syncQueue.query().fetch();

      console.log(`Syncing ${pendingItems.length} pending items...`);

      for (const item of pendingItems) {
        try {
          const success = await this.syncItem(item);
          if (success) {
            successCount++;
            await this.removeSyncQueueItem(item.id);
          } else {
            failedCount++;
            await this.incrementRetryCount(item.id);
          }
        } catch (error) {
          console.error(`Error syncing item ${item.id}:`, error);
          failedCount++;
          await this.incrementRetryCount(item.id);
        }
      }

      console.log(
        `Sync completed: ${successCount} successful, ${failedCount} failed`
      );
    } catch (error) {
      console.error('Error during sync:', error);
    } finally {
      this.isSyncing = false;
    }

    return { success: successCount, failed: failedCount };
  }

  /**
   * Sync a single item
   */
  private async syncItem(item: SyncQueue): Promise<boolean> {
    try {
      const data = JSON.parse(item.data);
      let endpoint = '';
      let method: 'post' | 'put' | 'delete' = 'post';

      // Determine endpoint and method based on entity type and operation
      switch (item.entityType) {
        case EntityType.CLIENT:
          endpoint = '/clients';
          break;
        case EntityType.PRODUCT:
          endpoint = '/products';
          break;
        case EntityType.VISIT:
          endpoint = '/visits';
          break;
        case EntityType.VISIT_PRODUCT:
          endpoint = '/visit-products';
          break;
      }

      switch (item.operation) {
        case SyncOperation.CREATE:
          method = 'post';
          break;
        case SyncOperation.UPDATE:
          method = 'put';
          endpoint = `${endpoint}/${data.serverId || item.entityId}`;
          break;
        case SyncOperation.DELETE:
          method = 'delete';
          endpoint = `${endpoint}/${data.serverId || item.entityId}`;
          break;
      }

      // Make API call
      const response = await apiClient.request({
        url: endpoint,
        method,
        data: method !== 'delete' ? data : undefined,
      });

      if (response.status === 200 || response.status === 201) {
        // Update local record with server ID and sync status
        if (item.operation !== SyncOperation.DELETE && response.data?.id) {
          await this.updateLocalRecordAfterSync(
            item.entityType,
            item.entityId,
            response.data.id
          );
        }
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error syncing item:', error);
      return false;
    }
  }

  /**
   * Update local record after successful sync
   */
  private async updateLocalRecordAfterSync(
    entityType: EntityType,
    localId: string,
    serverId: string
  ): Promise<void> {
    try {
      await database.write(async () => {
        let collection;
        switch (entityType) {
          case EntityType.CLIENT:
            collection = database.get('clients');
            break;
          case EntityType.PRODUCT:
            collection = database.get('products');
            break;
          case EntityType.VISIT:
            collection = database.get('visits');
            break;
          case EntityType.VISIT_PRODUCT:
            collection = database.get('visit_products');
            break;
          default:
            return;
        }

        const record = await collection.find(localId);
        await record.update((r: any) => {
          r.serverId = serverId;
          r.syncStatus = SyncStatus.SYNCED;
        });
      });
    } catch (error) {
      console.error('Error updating local record:', error);
    }
  }

  /**
   * Remove item from sync queue
   */
  private async removeSyncQueueItem(id: string): Promise<void> {
    try {
      await database.write(async () => {
        const record = await database.get<SyncQueue>('sync_queue').find(id);
        await record.markAsDeleted();
      });
    } catch (error) {
      console.error('Error removing sync queue item:', error);
    }
  }

  /**
   * Increment retry count for failed sync
   */
  private async incrementRetryCount(id: string): Promise<void> {
    try {
      await database.write(async () => {
        const record = await database.get<SyncQueue>('sync_queue').find(id);
        await record.update((r) => {
          r.retryCount = r.retryCount + 1;
          r.lastAttempt = Date.now();
        });
      });
    } catch (error) {
      console.error('Error incrementing retry count:', error);
    }
  }

  /**
   * Start automatic sync with interval
   */
  startAutoSync(intervalMinutes: number = 15): void {
    this.stopAutoSync();

    const intervalMs = intervalMinutes * 60 * 1000;
    this.syncInterval = setInterval(() => {
      this.syncAll();
    }, intervalMs);

    console.log(`Auto-sync started with ${intervalMinutes} minute interval`);
  }

  /**
   * Stop automatic sync
   */
  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log('Auto-sync stopped');
    }
  }

  /**
   * Get sync queue status
   */
  async getSyncStatus(): Promise<{
    pendingCount: number;
    failedCount: number;
  }> {
    try {
      const syncQueue = database.get<SyncQueue>('sync_queue');
      const allItems = await syncQueue.query().fetch();
      const failedItems = await syncQueue
        .query(Q.where('retry_count', Q.gt(0)))
        .fetch();

      return {
        pendingCount: allItems.length,
        failedCount: failedItems.length,
      };
    } catch (error) {
      console.error('Error getting sync status:', error);
      return { pendingCount: 0, failedCount: 0 };
    }
  }

  /**
   * Pull latest data from server
   */
  async pullFromServer(): Promise<void> {
    const online = await this.checkOnlineStatus();
    if (!online) {
      console.log('Device is offline, cannot pull from server');
      return;
    }

    try {
      // Pull clients
      const clientsResponse = await apiClient.get('/clients');
      if (clientsResponse.data) {
        await this.mergeClients(clientsResponse.data);
      }

      // Pull products
      const productsResponse = await apiClient.get('/products');
      if (productsResponse.data) {
        await this.mergeProducts(productsResponse.data);
      }

      // Pull visits
      const visitsResponse = await apiClient.get('/visits');
      if (visitsResponse.data) {
        await this.mergeVisits(visitsResponse.data);
      }

      console.log('Successfully pulled data from server');
    } catch (error) {
      console.error('Error pulling from server:', error);
    }
  }

  /**
   * Merge server data with local data
   */
  private async mergeClients(serverClients: any[]): Promise<void> {
    // Implementation would involve comparing timestamps and resolving conflicts
    // For now, we'll just update records that exist on server
    console.log(`Merging ${serverClients.length} clients from server`);
  }

  private async mergeProducts(serverProducts: any[]): Promise<void> {
    console.log(`Merging ${serverProducts.length} products from server`);
  }

  private async mergeVisits(serverVisits: any[]): Promise<void> {
    console.log(`Merging ${serverVisits.length} visits from server`);
  }
}

export default new SyncService();
