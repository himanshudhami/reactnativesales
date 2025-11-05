import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, children } from '@nozbe/watermelondb/decorators';
import { SyncStatus } from '../../types';

export default class Client extends Model {
  static table = 'clients';
  static associations = {
    visits: { type: 'has_many' as const, foreignKey: 'client_id' },
  };

  @field('name') name!: string;
  @field('email') email?: string;
  @field('phone') phone?: string;
  @field('address') address?: string;
  @field('latitude') latitude?: number;
  @field('longitude') longitude?: number;
  @field('notes') notes?: string;
  @field('sync_status') syncStatus!: SyncStatus;
  @field('server_id') serverId?: string;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('visits') visits: any;
}
