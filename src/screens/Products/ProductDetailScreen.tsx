import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useProduct } from '../../hooks/useProducts';
import { RootStackParamList } from '../../types';

type ProductDetailRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;

const ProductDetailScreen: React.FC = () => {
  const route = useRoute<ProductDetailRouteProp>();
  const { product } = useProduct(route.params.productId);

  if (!product) return <View style={styles.container}><Text>Loading...</Text></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      {product.description && <Text style={styles.description}>{product.description}</Text>}
      {product.sku && <Text>SKU: {product.sku}</Text>}
      <Text>Stock: {product.stock}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  name: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  price: { fontSize: 20, color: '#6200ee', marginBottom: 10 },
  description: { fontSize: 14, color: '#666', marginBottom: 10 },
});

export default ProductDetailScreen;
