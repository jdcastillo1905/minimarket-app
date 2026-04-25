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
  const [sqliteError, setSqliteError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      await initializeProductTable();
      const list = await getAllProducts();
      setProducts(list);
      setSqliteError(null);
    } catch (error) {
      const message = `Error al cargar productos: ${String(error)}`;
      setSqliteError(message);
      Alert.alert('Error SQLite', message);
    }
  }, []);

  useEffect(() => {
    async function initialize() {
      setIsLoading(true);
      try {
        await loadProducts();
      } finally {
        setIsLoading(false);
      }
    }

    void initialize();
  }, [loadProducts]);

  async function handleAddProduct(product: CreateProductInput) {
    try {
      await insertProduct(product);
      await loadProducts();
      setSqliteError(null);
    } catch (error) {
      const message = `Error al guardar producto: ${String(error)}`;
      setSqliteError(message);
      Alert.alert('Error SQLite', message);
    }
  }

  async function handleDeleteProduct(id: number) {
    try {
      await deleteProductById(id);
      await loadProducts();
      setSqliteError(null);
    } catch (error) {
      const message = `Error al eliminar producto: ${String(error)}`;
      setSqliteError(message);
      Alert.alert('Error SQLite', message);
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

        {sqliteError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{sqliteError}</Text>
          </View>
        ) : null}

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
  errorBanner: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    color: '#991b1b',
    fontSize: 13,
    fontWeight: '600',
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
