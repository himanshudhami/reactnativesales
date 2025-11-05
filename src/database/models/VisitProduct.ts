import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, relation } from '@nozbe/watermelondb/decorators';
import Visit from './Visit';
import Product from './Product';

export default class VisitProduct extends Model {
  static table = 'visit_products';
  static associations = {
    visits: { type: 'belongs_to' as const, key: 'visit_id' },
    products: { type: 'belongs_to' as const, key: 'product_id' },
  };

  @field('visit_id') visitId!: string;
  @field('product_id') productId!: string;
  @field('quantity') quantity!: number;
  @field('price') price!: number;
  @field('discount') discount?: number;
  @field('notes') notes?: string;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('visits', 'visit_id') visit: any;
  @relation('products', 'product_id') product: any;
}
