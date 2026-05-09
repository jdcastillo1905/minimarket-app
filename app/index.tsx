import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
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
import { formatCurrency } from '@/src/utils/formatCurrency';

type CartItem = Product & {
  quantity: number;
};

type DiscountType = 'amount' | 'percentage';

export default function HomeScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sqliteError, setSqliteError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [pausedCart, setPausedCart] = useState<CartItem[] | null>(null);
  const [discountType, setDiscountType] = useState<DiscountType>('amount');
  const [discountValue, setDiscountValue] = useState('0');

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
      Alert.alert('Producto guardado', 'El producto fue agregado al inventario.');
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

  function handleAddToCart(product: Product) {
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
  }

  function handleAdjustQuantity(id: number, delta: number) {
    setCartItems((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function handlePauseCart() {
    if (cartItems.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos antes de pausar el carrito.');
      return;
    }
    setPausedCart(cartItems);
    setCartItems([]);
    Alert.alert('Carrito en espera', 'El carrito se ha puesto en espera.');
  }

  function handleResumeCart() {
    if (!pausedCart || pausedCart.length === 0) {
      Alert.alert('Sin carrito guardado', 'No hay un carrito en espera.');
      return;
    }
    setCartItems(pausedCart);
    setPausedCart(null);
  }

  function handleCheckout() {
    if (cartItems.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos antes de finalizar la venta.');
      return;
    }

    const subtotal = cartItems.reduce((total, item) => total + item.precio * item.quantity, 0);
    const discount = Number(discountValue) || 0;
    const finalTotal = discountType === 'percentage'
      ? Math.max(0, subtotal - subtotal * (discount / 100))
      : Math.max(0, subtotal - discount);

    Alert.alert(
      'Pedido confirmado',
      `Total: ${formatCurrency(finalTotal)}\nProductos: ${cartItems.length}`,
      [{ text: 'Aceptar' }]
    );

    setCartItems([]);
    setDiscountValue('0');
    setDiscountType('amount');
  }

  function handleRefresh() {
    setIsRefreshing(true);
    void loadProducts().finally(() => setIsRefreshing(false));
  }

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) {
          return true;
        }
        return (
          product.nombre.toLowerCase().includes(query) ||
          (product.categoria?.toLowerCase().includes(query) ?? false) ||
          (product.codigoBarra?.toLowerCase().includes(query) ?? false)
        );
      }),
    [products, searchQuery]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.precio * item.quantity, 0),
    [cartItems]
  );

  const totalWithDiscount = useMemo(() => {
    const discount = Number(discountValue) || 0;
    if (discountType === 'percentage') {
      return Math.max(0, subtotal - subtotal * (discount / 100));
    }
    return Math.max(0, subtotal - discount);
  }, [subtotal, discountType, discountValue]);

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
        <View style={styles.headerRow}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Smart-Mkt</Text>
            <Text style={styles.subtitle}>Inventario, carrito y entrega en un solo lugar.</Text>
          </View>
          <Pressable style={styles.mapButton} onPress={() => router.push('/map')}>
            <Text style={styles.mapButtonText}>Ver mapa</Text>
          </Pressable>
        </View>

        {sqliteError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{sqliteError}</Text>
          </View>
        ) : null}

        <ProductForm onSubmit={handleAddProduct} />

        <View style={styles.searchArea}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar por producto, categoria o barcode"
            style={styles.searchInput}
          />
        </View>

        <Text style={styles.sectionTitle}>Catálogo</Text>
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onDelete={handleDeleteProduct}
              onAddToCart={handleAddToCart}
            />
          )}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                {searchQuery
                  ? 'No se encontraron productos que coincidan con la búsqueda.'
                  : 'No hay productos registrados todavía.'}
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.cartPanel}>
          <View style={styles.cartHeader}>
            <Text style={styles.cartTitle}>Carrito ({cartItems.length})</Text>
            <View style={styles.cartButtonsRow}>
              <Pressable style={styles.secondaryButton} onPress={handlePauseCart}>
                <Text style={styles.secondaryButtonText}>Pausar</Text>
              </Pressable>
              <Pressable style={styles.secondaryButton} onPress={handleResumeCart}>
                <Text style={styles.secondaryButtonText}>Reanudar</Text>
              </Pressable>
            </View>
          </View>

          {cartItems.length === 0 ? (
            <Text style={styles.emptyStateText}>Agrega productos para iniciar la venta.</Text>
          ) : (
            cartItems.map((item) => (
              <View key={item.id} style={styles.cartItem}>
                <View style={styles.cartItemInfo}>
                  <Text style={styles.cartItemName}>{item.nombre}</Text>
                  <Text style={styles.cartItemDetail}>{item.quantity} x {formatCurrency(item.precio)}</Text>
                </View>
                <View style={styles.quantityButtons}>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() => handleAdjustQuantity(item.id, -1)}>
                    <Text style={styles.quantityButtonText}>-</Text>
                  </Pressable>
                  <Text style={styles.quantityValue}>{item.quantity}</Text>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() => handleAdjustQuantity(item.id, 1)}>
                    <Text style={styles.quantityButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}

          <View style={styles.discountRow}>
            <TextInput
              value={discountValue}
              onChangeText={(value) => setDiscountValue(value.replace(/[^\d.]/g, ''))}
              placeholder={discountType === 'percentage' ? 'Descuento %' : 'Descuento CLP'}
              keyboardType="decimal-pad"
              style={[styles.input, styles.discountInput]}
            />
            <Pressable
              style={[styles.secondaryButton, styles.discountTypeButton]}
              onPress={() => setDiscountType((prev) => (prev === 'amount' ? 'percentage' : 'amount'))}>
              <Text style={styles.secondaryButtonText}>
                {discountType === 'amount' ? 'CLP' : '%'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Subtotal</Text>
            <Text style={styles.totalsValue}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Total</Text>
            <Text style={styles.totalsValue}>{formatCurrency(totalWithDiscount)}</Text>
          </View>

          <Pressable style={styles.checkoutButton} onPress={handleCheckout}>
            <Text style={styles.checkoutButtonText}>Finalizar venta</Text>
          </Pressable>
        </View>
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
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 8,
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
  },
  mapButton: {
    backgroundColor: '#0a8f3d',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mapButtonText: {
    color: '#ffffff',
    fontWeight: '700',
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
  searchArea: {
    marginBottom: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  listContent: {
    paddingBottom: 18,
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
  cartPanel: {
    marginTop: 8,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  cartButtonsRow: {
    flexDirection: 'row',
  },
  secondaryButton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontWeight: '700',
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 10,
  },
  cartItemInfo: {
    flex: 1,
    marginRight: 10,
  },
  cartItemName: {
    color: '#0f172a',
    fontWeight: '700',
    marginBottom: 4,
  },
  cartItemDetail: {
    color: '#475569',
  },
  quantityButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    backgroundColor: '#0f766e',
    borderRadius: 8,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  quantityValue: {
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
    color: '#0f172a',
  },
  discountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  discountInput: {
    flex: 1,
  },
  discountTypeButton: {
    minWidth: 80,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f8fafc',
    fontSize: 15,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalsLabel: {
    color: '#334155',
    fontWeight: '600',
  },
  totalsValue: {
    color: '#0f172a',
    fontWeight: '700',
  },
  checkoutButton: {
    marginTop: 10,
    backgroundColor: '#0a8f3d',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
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
