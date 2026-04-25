import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { CreateProductInput } from '@/src/types/Product';

type ProductFormProps = {
  onSubmit: (product: CreateProductInput) => Promise<void>;
};

type ProductFormErrors = {
  nombre?: string;
  precio?: string;
  stock?: string;
};

const INITIAL_ERRORS: ProductFormErrors = {};

export function ProductForm({ onSubmit }: ProductFormProps) {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [categoria, setCategoria] = useState('');
  const [errors, setErrors] = useState<ProductFormErrors>(INITIAL_ERRORS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateForm(): { isValid: boolean; payload?: CreateProductInput } {
    const nextErrors: ProductFormErrors = {};
    const normalizedName = nombre.trim();
    const normalizedPrice = precio.trim();
    const parsedPrice = Number.parseInt(normalizedPrice, 10);
    const parsedStock = Number(stock);

    if (!normalizedName) {
      nextErrors.nombre = 'El nombre es obligatorio.';
    }

    if (!normalizedPrice) {
      nextErrors.precio = 'El precio es obligatorio.';
    } else if (!/^\d+$/.test(normalizedPrice)) {
      nextErrors.precio = 'El precio debe ser un numero entero sin decimales.';
    } else if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.precio = 'El precio debe ser mayor que 0.';
    }

    if (!stock.trim()) {
      nextErrors.stock = 'El stock es obligatorio.';
    } else if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      nextErrors.stock = 'El stock debe ser un numero entero mayor o igual que 0.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return { isValid: false };
    }

    return {
      isValid: true,
      payload: {
        nombre: normalizedName,
        precio: parsedPrice,
        stock: parsedStock,
        categoria: categoria.trim() || null,
      },
    };
  }

  async function handleSubmit() {
    const validation = validateForm();
    if (!validation.isValid || !validation.payload) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(validation.payload);
      setNombre('');
      setPrecio('');
      setStock('');
      setCategoria('');
      setErrors(INITIAL_ERRORS);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nombre *</Text>
      <TextInput
        value={nombre}
        onChangeText={setNombre}
        placeholder="Ej: Arroz 1kg"
        style={styles.input}
      />
      {errors.nombre ? <Text style={styles.errorText}>{errors.nombre}</Text> : null}

      <Text style={styles.label}>Precio *</Text>
      <TextInput
        value={precio}
        onChangeText={(text) => setPrecio(text.replace(/[^\d]/g, ''))}
        placeholder="Ej: 1490"
        keyboardType="number-pad"
        style={styles.input}
      />
      {errors.precio ? <Text style={styles.errorText}>{errors.precio}</Text> : null}

      <Text style={styles.label}>Stock *</Text>
      <TextInput
        value={stock}
        onChangeText={setStock}
        placeholder="Ej: 15"
        keyboardType="number-pad"
        style={styles.input}
      />
      {errors.stock ? <Text style={styles.errorText}>{errors.stock}</Text> : null}

      <Text style={styles.label}>Categoria (opcional)</Text>
      <TextInput
        value={categoria}
        onChangeText={setCategoria}
        placeholder="Ej: Abarrotes"
        style={styles.input}
      />

      <Pressable style={styles.button} onPress={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Agregar producto</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
    backgroundColor: '#f8fafc',
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 8,
    fontSize: 12,
  },
  button: {
    marginTop: 10,
    backgroundColor: '#0f766e',
    borderRadius: 8,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
