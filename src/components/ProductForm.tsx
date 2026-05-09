import { BarCodeScanner } from 'expo-barcode-scanner';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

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
  const [imagenUri, setImagenUri] = useState<string | null>(null);
  const [codigoBarra, setCodigoBarra] = useState('');
  const [errors, setErrors] = useState<ProductFormErrors>(INITIAL_ERRORS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);

  useEffect(() => {
    async function requestScannerPermission() {
      await BarCodeScanner.requestPermissionsAsync();
    }

    void requestScannerPermission();
  }, []);

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets.length > 0) {
      setImagenUri(result.assets[0].uri);
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets.length > 0) {
      setImagenUri(result.assets[0].uri);
    }
  }

  function handleBarCodeScanned({ data }: { data: string }) {
    setCodigoBarra(data);
    setScannerVisible(false);
  }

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
        imagenUri,
        codigoBarra: codigoBarra.trim() || null,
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
      setImagenUri(null);
      setCodigoBarra('');
      setErrors(INITIAL_ERRORS);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Registro de producto</Text>
      <TextInput
        value={nombre}
        onChangeText={setNombre}
        placeholder="Nombre del producto"
        style={styles.input}
      />
      {errors.nombre ? <Text style={styles.errorText}>{errors.nombre}</Text> : null}

      <TextInput
        value={precio}
        onChangeText={(text) => setPrecio(text.replace(/[^\d]/g, ''))}
        placeholder="Precio (ej. 1490)"
        keyboardType="number-pad"
        style={styles.input}
      />
      {errors.precio ? <Text style={styles.errorText}>{errors.precio}</Text> : null}

      <TextInput
        value={stock}
        onChangeText={setStock}
        placeholder="Stock inicial"
        keyboardType="number-pad"
        style={styles.input}
      />
      {errors.stock ? <Text style={styles.errorText}>{errors.stock}</Text> : null}

      <TextInput
        value={categoria}
        onChangeText={setCategoria}
        placeholder="Categoria (opcional)"
        style={styles.input}
      />

      <View style={styles.imageActionsRow}>
        <Pressable style={styles.secondaryButton} onPress={pickImage}>
          <Text style={styles.secondaryButtonText}>Galería</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={takePhoto}>
          <Text style={styles.secondaryButtonText}>Cámara</Text>
        </Pressable>
      </View>

      {imagenUri ? (
        <Image source={{ uri: imagenUri }} style={styles.previewImage} />
      ) : (
        <View style={styles.previewPlaceholder}>
          <Text style={styles.previewPlaceholderText}>Vista previa de imagen</Text>
        </View>
      )}

      <View style={styles.barcodeRow}>
        <TextInput
          value={codigoBarra}
          onChangeText={setCodigoBarra}
          placeholder="Código de barras (opcional)"
          style={[styles.input, styles.barcodeInput]}
        />
        <Pressable
          style={styles.scanButton}
          onPress={() => setScannerVisible(true)}>
          <Text style={styles.scanButtonText}>Escanear</Text>
        </Pressable>
      </View>

      <Pressable style={styles.submitButton} onPress={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.submitButtonText}>Guardar producto</Text>
        )}
      </Pressable>

      <Modal visible={scannerVisible} animationType="slide">
        <View style={styles.scannerContainer}>
          <BarCodeScanner
            onBarCodeScanned={handleBarCodeScanned}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.scannerOverlay}>
            <Text style={styles.scannerText}>Apunta al código de barras</Text>
            <Pressable style={styles.closeScanner} onPress={() => setScannerVisible(false)}>
              <Text style={styles.closeScannerText}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    backgroundColor: '#f8fafc',
    fontSize: 15,
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 10,
    fontSize: 12,
  },
  imageActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#e2e8f0',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontWeight: '700',
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    marginBottom: 10,
  },
  previewPlaceholder: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  previewPlaceholderText: {
    color: '#64748b',
    fontSize: 13,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  barcodeInput: {
    flex: 1,
  },
  scanButton: {
    backgroundColor: '#0a8f3d',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  scanButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: '#0f766e',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scannerOverlay: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerText: {
    color: '#ffffff',
    fontSize: 16,
    marginBottom: 14,
    textAlign: 'center',
  },
  closeScanner: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  closeScannerText: {
    color: '#0f172a',
    fontWeight: '700',
  },
});
