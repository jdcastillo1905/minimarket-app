import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/src/types/Product';

type ProductCardProps = {
  product: Product;
  onDelete: (id: number) => Promise<void>;
};

export function ProductCard({ product, onDelete }: ProductCardProps) {
  const categoryLabel = product.categoria?.trim() ? product.categoria : 'Sin categoria';

  return (
    <View style={styles.card}>
      <Text style={styles.name}>{product.nombre}</Text>
      <Text style={styles.detail}>Precio: ${product.precio.toFixed(2)}</Text>
      <Text style={styles.detail}>Stock: {product.stock}</Text>
      <Text style={styles.detail}>Categoria: {categoryLabel}</Text>

      <Pressable style={styles.deleteButton} onPress={() => onDelete(product.id)}>
        <Text style={styles.deleteButtonText}>Eliminar producto</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  detail: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 2,
  },
  deleteButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
