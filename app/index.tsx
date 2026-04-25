import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ProductCard } from '@/src/components/ProductCard';
import { ProductForm } from '@/src/components/ProductForm';
import {
  deleteProductById,
  getAllProducts,
  initializeProductTable,
  insertProduct,
} from '@/src/database/productRepository';
import type { CreateProductInput, Product } from '@/src/types/Product';

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      await initializeProductTable();
      const list = await getAllProducts();
      setProducts(list);
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  }, []);

  useEffect(() => {
    async function initialize() {
      setIsLoading(true);
      await loadProducts();
      setIsLoading(false);
    }

    void initialize();
  }, [loadProducts]);

  async function handleAddProduct(product: CreateProductInput) {
    try {
      await insertProduct(product);
      await loadProducts();
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  }

  async function handleDeleteProduct(id: number) {
    try {
      await deleteProductById(id);
      await loadProducts();
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    await loadProducts();
    setIsRefreshing(false);
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0f766e" />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Minimarket App</Text>
        <Text style={styles.subtitle}>Gestion basica de productos con SQLite local.</Text>

        <ProductForm onSubmit={handleAddProduct} />

        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ProductCard product={item} onDelete={handleDeleteProduct} />}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No hay productos registrados todavia.</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 14,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyState: {
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  emptyStateText: {
    color: '#475569',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#f1f5f9',
  },
  loadingText: {
    fontSize: 14,
    color: '#334155',
  },
});
