import { Model, Q } from '@nozbe/watermelondb';
import { field, date, readonly, relation, children, lazy } from '@nozbe/watermelondb/decorators';
import { SyncStatus, VisitType, VisitStatus } from '../../types';
import Client from './Client';

export default class Visit extends Model {
  static table = 'visits';
  static associations = {
    clients: { type: 'belongs_to' as const, key: 'client_id' },
    visit_products: { type: 'has_many' as const, foreignKey: 'visit_id' },
  };

  @field('client_id') clientId!: string;
  @field('scheduled_date') scheduledDate?: number;
  @field('actual_date') actualDate?: number;
  @field('visit_type') visitType!: VisitType;
  @field('status') status!: VisitStatus;
  @field('latitude') latitude?: number;
  @field('longitude') longitude?: number;
  @field('check_in_time') checkInTime?: number;
  @field('check_out_time') checkOutTime?: number;
  @field('notes') notes?: string;
  @field('outcome') outcome?: string;
  @field('sync_status') syncStatus!: SyncStatus;
  @field('server_id') serverId?: string;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('clients', 'client_id') client: any;
  @children('visit_products') visitProducts: any;

  @lazy products = this.collections
    .get('visit_products')
    .query(Q.where('visit_id', this.id));
}
