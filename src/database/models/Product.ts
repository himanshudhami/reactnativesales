import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';
import { SyncStatus } from '../../types';

export default class Product extends Model {
  static table = 'products';

  @field('name') name!: string;
  @field('description') description?: string;
  @field('sku') sku?: string;
  @field('price') price!: number;
  @field('category') category?: string;
  @field('image_url') imageUrl?: string;
  @field('stock') stock!: number;
  @field('sync_status') syncStatus!: SyncStatus;
  @field('server_id') serverId?: string;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
