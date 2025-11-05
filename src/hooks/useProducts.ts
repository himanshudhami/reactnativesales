import { useState, useEffect } from 'react';
import { database } from '../database';
import { Product } from '../database/models';
import { ProductFormData, SyncStatus, EntityType, SyncOperation } from '../types';
import SyncService from '../services/SyncService';
import { Q } from '@nozbe/watermelondb';

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();

    const subscription = database
      .get<Product>('products')
      .query()
      .observe()
      .subscribe((data) => {
        setProducts(data);
      });

    return () => subscription.unsubscribe();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsCollection = database.get<Product>('products');
      const data = await productsCollection.query().fetch();
      setProducts(data);
      setError(null);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (data: ProductFormData): Promise<Product | null> => {
    try {
      setLoading(true);
      let newProduct: Product | null = null;

      await database.write(async () => {
        newProduct = await database.get<Product>('products').create((product) => {
          product.name = data.name;
          product.description = data.description;
          product.sku = data.sku;
          product.price = data.price;
          product.category = data.category;
          product.stock = data.stock;
          product.syncStatus = SyncStatus.PENDING;
        });
      });

      if (newProduct) {
        await SyncService.addToSyncQueue(
          EntityType.PRODUCT,
          newProduct.id,
          SyncOperation.CREATE,
          data
        );
      }

      setError(null);
      return newProduct;
    } catch (err) {
      console.error('Error creating product:', err);
      setError('Failed to create product');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (
    id: string,
    data: Partial<ProductFormData>
  ): Promise<boolean> => {
    try {
      setLoading(true);
      const productsCollection = database.get<Product>('products');
      const product = await productsCollection.find(id);

      await database.write(async () => {
        await product.update((p) => {
          if (data.name !== undefined) p.name = data.name;
          if (data.description !== undefined) p.description = data.description;
          if (data.sku !== undefined) p.sku = data.sku;
          if (data.price !== undefined) p.price = data.price;
          if (data.category !== undefined) p.category = data.category;
          if (data.stock !== undefined) p.stock = data.stock;
          p.syncStatus = SyncStatus.PENDING;
        });
      });

      await SyncService.addToSyncQueue(EntityType.PRODUCT, id, SyncOperation.UPDATE, {
        id,
        serverId: product.serverId,
        ...data,
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error updating product:', err);
      setError('Failed to update product');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      const productsCollection = database.get<Product>('products');
      const product = await productsCollection.find(id);

      await database.write(async () => {
        await product.markAsDeleted();
      });

      await SyncService.addToSyncQueue(EntityType.PRODUCT, id, SyncOperation.DELETE, {
        id,
        serverId: product.serverId,
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error deleting product:', err);
      setError('Failed to delete product');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (query: string): Promise<Product[]> => {
    try {
      const productsCollection = database.get<Product>('products');
      const results = await productsCollection
        .query(
          Q.or(
            Q.where('name', Q.like(`%${Q.sanitizeLikeString(query)}%`)),
            Q.where('sku', Q.like(`%${Q.sanitizeLikeString(query)}%`)),
            Q.where('category', Q.like(`%${Q.sanitizeLikeString(query)}%`))
          )
        )
        .fetch();
      return results;
    } catch (err) {
      console.error('Error searching products:', err);
      return [];
    }
  };

  return {
    products,
    loading,
    error,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
  };
};

export const useProduct = (id: string) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProduct();

    const subscription = database
      .get<Product>('products')
      .findAndObserve(id)
      .subscribe((data) => {
        setProduct(data);
      });

    return () => subscription.unsubscribe();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const productsCollection = database.get<Product>('products');
      const data = await productsCollection.find(id);
      setProduct(data);
      setError(null);
    } catch (err) {
      console.error('Error loading product:', err);
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  return { product, loading, error, loadProduct };
};
