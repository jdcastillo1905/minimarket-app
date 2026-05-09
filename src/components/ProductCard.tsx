import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/src/types/Product';
import { formatCurrency } from '@/src/utils/formatCurrency';

type ProductCardProps = {
  product: Product;
  onDelete: (id: number) => Promise<void>;
  onAddToCart: (product: Product) => void;
};

export function ProductCard({ product, onDelete, onAddToCart }: ProductCardProps) {
  const categoryLabel = product.categoria?.trim() ? product.categoria : 'Sin categoria';
  const formattedPrice = formatCurrency(product.precio);

  function confirmDelete() {
    Alert.alert(
      'Confirmar eliminacion',
      `Se eliminara el producto "${product.nombre}".`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void onDelete(product.id);
          },
        },
      ]
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        {product.imagenUri ? (
          <Image source={{ uri: product.imagenUri }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Sin imagen</Text>
          </View>
        )}
      </View>
      <Text style={styles.name}>{product.nombre}</Text>
      <Text style={styles.detail}>{formattedPrice}</Text>
      <Text style={styles.detail}>Stock: {product.stock}</Text>
      <Text style={styles.detail}>{categoryLabel}</Text>

      <View style={styles.actionsRow}>
        <Pressable style={styles.addButton} onPress={() => onAddToCart(product)}>
          <Text style={styles.addButtonText}>Agregar</Text>
        </Pressable>
        <Pressable style={styles.deleteButton} onPress={confirmDelete}>
          <Text style={styles.deleteButtonText}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  imageWrapper: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  placeholderText: {
    color: '#64748b',
    fontSize: 13,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  detail: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 2,
  },
  actionsRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  addButton: {
    flex: 1,
    backgroundColor: '#0a8f3d',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
