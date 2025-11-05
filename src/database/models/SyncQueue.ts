import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';
import { EntityType, SyncOperation } from '../../types';

export default class SyncQueue extends Model {
  static table = 'sync_queue';

  @field('entity_type') entityType!: EntityType;
  @field('entity_id') entityId!: string;
  @field('operation') operation!: SyncOperation;
  @field('data') data!: string;
  @field('retry_count') retryCount!: number;
  @field('last_attempt') lastAttempt?: number;
  @readonly @date('created_at') createdAt!: Date;
}
