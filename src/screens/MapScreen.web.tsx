import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function MapScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Geolocalización de envío</Text>
        <Text style={styles.subtitle}>Esta funcionalidad solo está disponible en dispositivos móviles (iOS/Android).</Text>
        <Text style={styles.webMessage}>
          Para probar la geolocalización, abre la app en un dispositivo móvil con Expo Go.
        </Text>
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
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  subtitle: {
    color: '#475569',
    fontSize: 14,
    marginBottom: 16,
  },
  webMessage: {
    color: '#64748b',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
});