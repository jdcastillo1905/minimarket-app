import { useEffect, useState } from 'react';
import { Alert, Button, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function requestLocation() {
      setIsLoading(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setPermissionStatus(status);

        if (status !== 'granted') {
          Alert.alert('Permiso denegado', 'Necesitamos acceso a la ubicación para mostrar el mapa.');
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
        setLocation(currentLocation);

        const [place] = await Location.reverseGeocodeAsync(currentLocation.coords);
        if (place) {
          setAddress(
            [place.name, place.street, place.subregion, place.region, place.country]
              .filter(Boolean)
              .join(', ')
          );
        }
      } catch (error) {
        Alert.alert('Error de ubicación', String(error));
      } finally {
        setIsLoading(false);
      }
    }

    void requestLocation();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Geolocalización de envío</Text>
        <Text style={styles.subtitle}>Localiza el punto exacto de entrega del repartidor.</Text>

        {isLoading ? (
          <Text style={styles.statusText}>Obteniendo ubicación...</Text>
        ) : permissionStatus !== 'granted' ? (
          <View style={styles.warningCard}>
            <Text style={styles.warningText}>Permiso de ubicación rechazado.</Text>
            <Button title="Intentar de nuevo" onPress={() => void Location.requestForegroundPermissionsAsync()} />
          </View>
        ) : location ? (
          <>
            <View style={styles.detailsCard}>
              <Text style={styles.addressLabel}>Dirección aproximada</Text>
              <Text style={styles.addressText}>{address ?? 'Dirección no disponible'}</Text>
            </View>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}>
              <Marker
                coordinate={{
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                }}
                title="Punto de entrega"
                description={address ?? 'Ubicación detectada'}
              />
            </MapView>
          </>
        ) : (
          <Text style={styles.statusText}>No se pudo obtener la ubicación.</Text>
        )}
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
  statusText: {
    color: '#334155',
    fontSize: 15,
  },
  warningCard: {
    padding: 16,
    backgroundColor: '#fef3c7',
    borderRadius: 14,
    borderColor: '#f59e0b',
    borderWidth: 1,
  },
  warningText: {
    color: '#92400e',
    marginBottom: 10,
    fontSize: 15,
  },
  detailsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  addressLabel: {
    color: '#0f172a',
    fontWeight: '700',
    marginBottom: 6,
  },
  addressText: {
    color: '#475569',
    fontSize: 15,
  },
  map: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
});