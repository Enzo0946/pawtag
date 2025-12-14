import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  TextInput,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// --- TYPES ---
interface PetLocation {
  id: string;
  name: string;
  lastSeen: string;
  dateLost: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  imageUri?: string;
}

interface MapScreenProps {
  petLocation?: PetLocation;
  onBack?: () => void;
}

type RootStackParamList = {
  SignIn: undefined;
  dogcatcher: undefined;
  dogowner: undefined;
  MapScreen: { petLocation?: PetLocation };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// --- PERMISSION HANDLER ---
async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'This app requires access to your location.',
          buttonPositive: 'OK',
          buttonNegative: 'Cancel',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  }
  return true;
}

// --- MAIN COMPONENT ---
export default function MapScreen({ petLocation, onBack }: MapScreenProps) {
  const navigation = useNavigation<NavigationProp>();

  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationStatus, setLocationStatus] = useState<'loading' | 'success' | 'error' | 'default'>('default');

  // Get user location
  const getUserLocation = () => {
    setLoading(true);
    setLocationStatus('loading');

    // Mock implementation for now
    setTimeout(() => {
      setUserLocation({
        latitude: 13.7683,
        longitude: 123.0342,
      });
      setLoading(false);
      setLocationStatus('success');
    }, 1000);
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    Alert.alert('Search', `Searching for: ${searchQuery}`);
  };

  const focusOnPet = () => {
    if (petLocation) {
      Alert.alert(
        'Pet Location',
        `Focusing on ${petLocation.name}'s location at ${petLocation.lastSeen}`
      );
    }
  };

  const openInGoogleMaps = () => {
    if (petLocation) {
      const { latitude, longitude } = petLocation.coordinate;
      const url = Platform.select({
        ios: `maps:0,0?q=${latitude},${longitude}`,
        android: `geo:0,0?q=${latitude},${longitude}`,
      });

      if (url) {
        Linking.openURL(url).catch(() => {
          Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
        });
      }
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {petLocation ? `${petLocation.name}'s Last Known Location` : 'Map View'}
        </Text>
      </View>

      {/* Search Bar - only show if not viewing specific pet */}
      {!petLocation && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for a location..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Map Container */}
      <View style={styles.mapContainer}>
        {/* Location Status Banner */}
        {locationStatus === 'error' && (
          <View style={styles.statusBannerError}>
            <Text style={styles.statusBannerText}>
              📍 Using default location (Sipocot area) - Location access unavailable
            </Text>
          </View>
        )}

        {locationStatus === 'success' && userLocation && (
          <View style={styles.statusBannerSuccess}>
            <Text style={styles.statusBannerText}>
              📍 Your location: {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
            </Text>
          </View>
        )}

        {/* Simulated Map Background */}
        <View style={[styles.mapBackground, locationStatus !== 'default' && { paddingTop: 40 }]}>
          <View style={styles.mapContent}>
            <Text style={styles.mapIcon}>🗺️</Text>
            <Text style={styles.mapLabel}>Interactive Map</Text>

            {petLocation && (
              <View style={styles.petLocationCard}>
                <View style={styles.petLocationHeader}>
                  <View style={styles.petMarker}>
                    <Text style={styles.petMarkerIcon}>🐾</Text>
                  </View>
                  <View style={styles.petLocationInfo}>
                    <Text style={styles.petLocationName}>{petLocation.name}</Text>
                    <Text style={styles.petLocationSubtext}>Last seen here</Text>
                  </View>
                </View>

                <View style={styles.petLocationDetails}>
                  <Text style={styles.petLocationDetailText}>
                    <Text style={styles.petLocationDetailLabel}>Location:</Text> {petLocation.lastSeen}
                  </Text>
                  <Text style={styles.petLocationDetailText}>
                    <Text style={styles.petLocationDetailLabel}>Date lost:</Text> {petLocation.dateLost}
                  </Text>
                  <Text style={styles.petLocationDetailText}>
                    <Text style={styles.petLocationDetailLabel}>Coordinates:</Text>{' '}
                    {petLocation.coordinate.latitude.toFixed(4)}, {petLocation.coordinate.longitude.toFixed(4)}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity style={styles.zoomButton} onPress={() => Alert.alert('Zoom In')}>
            <Text style={styles.zoomButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.zoomButton} onPress={() => Alert.alert('Zoom Out')}>
            <Text style={styles.zoomButtonText}>−</Text>
          </TouchableOpacity>
        </View>

        {/* Location Button */}
        <TouchableOpacity style={styles.locationButton} onPress={getUserLocation}>
          <Text style={styles.locationButtonText}>📍</Text>
        </TouchableOpacity>

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingContent}>
              <ActivityIndicator size="large" color="#21B100" />
              <Text style={styles.loadingText}>Getting location...</Text>
            </View>
          </View>
        )}
      </View>

      {/* Pet Info Bottom Card */}
      {petLocation && (
        <View style={styles.petInfoCard}>
          <View style={styles.petInfoContent}>
            <View style={styles.petAvatar}>
              <Text style={styles.petAvatarIcon}>🐱</Text>
            </View>
            <Text style={styles.petWaitingText}>Your pet is waiting for you</Text>
            <View style={styles.petActionButtons}>
              <TouchableOpacity style={styles.focusButton} onPress={focusOnPet}>
                <Text style={styles.focusButtonText}>Focus Location</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.mapsButton} onPress={openInGoogleMaps}>
                <Text style={styles.mapsButtonText}>Open in Maps</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Attribution */}
      <View style={styles.attribution}>
        <Text style={styles.attributionText}>
          🗺️ Interactive Map View • Click "Open in Maps" for full navigation
        </Text>
      </View>
    </SafeAreaView>
  );
}

// --- STYLES (unchanged) ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#21B100',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { marginRight: 16 },
  backButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '600', flex: 1 },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 20,
    fontSize: 14,
  },
  searchButton: { backgroundColor: '#21B100', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  searchButtonText: { color: '#fff', fontWeight: '600' },
  mapContainer: { flex: 1, position: 'relative' },
  statusBannerError: {
    position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: '#f59e0b', padding: 8, zIndex: 10,
  },
  statusBannerSuccess: {
    position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: '#10b981', padding: 8, zIndex: 10,
  },
  statusBannerText: { color: '#fff', fontSize: 12, textAlign: 'center' },
  mapBackground: { flex: 1, backgroundColor: '#dcfce7' },
  mapContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  mapIcon: { fontSize: 64, marginBottom: 16 },
  mapLabel: { fontSize: 16, fontWeight: '500', color: '#15803d', marginBottom: 16 },
  petLocationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  petLocationHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  petMarker: {
    width: 48,
    height: 48,
    backgroundColor: '#FFC800',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#21B100',
    alignItems: 'center',
    justifyContent: 'center',
  },
  petMarkerIcon: { fontSize: 18 },
  petLocationInfo: { flex: 1 },
  petLocationName: { fontSize: 16, fontWeight: 'bold', color: '#21B100' },
  petLocationSubtext: { fontSize: 12, color: '#6b7280' },
  petLocationDetails: { gap: 4 },
  petLocationDetailText: { fontSize: 12, color: '#374151' },
  petLocationDetailLabel: { fontWeight: '600' },
  mapControls: { position: 'absolute', top: 16, right: 16, gap: 8 },
  zoomButton: {
    width: 40, height: 40, backgroundColor: '#21B100', borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  zoomButtonText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  locationButton: {
    position: 'absolute', bottom: 16, right: 16, width: 48, height: 48,
    backgroundColor: '#21B100', borderRadius: 24, alignItems: 'center',
    justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  locationButtonText: { fontSize: 20 },
  loadingOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center',
  },
  loadingContent: { backgroundColor: '#fff', borderRadius: 12, padding: 24, alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#374151' },
  petInfoCard: { backgroundColor: '#fff', padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  petInfoContent: { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, alignItems: 'center' },
  petAvatar: {
    width: 64, height: 64, backgroundColor: '#FFC800', borderRadius: 32, borderWidth: 4,
    borderColor: '#21B100', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  petAvatarIcon: { fontSize: 24 },
  petWaitingText: { fontSize: 18, fontWeight: 'bold', color: '#21B100', marginBottom: 12, textAlign: 'center' },
  petActionButtons: { flexDirection: 'row', gap: 8 },
  focusButton: { flex: 1, backgroundColor: '#21B100', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  focusButtonText: { color: '#fff', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  mapsButton: { flex: 1, backgroundColor: '#f59e0b', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  mapsButtonText: { color: '#fff', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  attribution: { backgroundColor: '#f3f4f6', padding: 8, alignItems: 'center' },
  attributionText: { fontSize: 10, color: '#6b7280', textAlign: 'center' },
});
