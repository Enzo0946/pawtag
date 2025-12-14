import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
} from "react-native";
import MapView, { Marker, Circle, Region, MapPressEvent } from "react-native-maps";
import Geolocation from "react-native-geolocation-service";

type Props = {
  navigation?: any;
  route?: any;
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
  onBack?: () => void;
};

const MapPickerScreen: React.FC<Props> = ({ navigation, route, onLocationSelect, onBack }) => {
  const DEFAULT_REGION: Region = {
  latitude: 13.7680, // Sipocot, Camarines Sur
  longitude: 122.9762,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

  const [region, setRegion] = useState<Region>(DEFAULT_REGION);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [radius, setRadius] = useState<number>(50);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const handleMapPress = (e: MapPressEvent) => setSelectedLocation(e.nativeEvent.coordinate);

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: "Location Permission",
            message: "This app needs access to your location.",
            buttonPositive: "OK",
            buttonNegative: "Cancel",
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn("Permission request error:", err);
        return false;
      }
    }
    return true;
  };

  const handleUseMyLocation = async () => {
    if (isGettingLocation) return;
    
    setIsGettingLocation(true);
    console.log("Button pressed: Getting location...");

    const hasPermission = await requestLocationPermission();
    console.log("Has location permission:", hasPermission);

    if (!hasPermission) {
      console.warn("Permission denied. Using map center.");
      Alert.alert(
        "Permission Denied", 
        "Location access is required to use your current position."
      );
      setIsGettingLocation(false);
      return;
    }

    console.log("Fetching current position...");
    Geolocation.getCurrentPosition(
      (position) => {
        console.log("Position fetched successfully:", position);

        const { latitude, longitude } = position.coords;
        setSelectedLocation({ latitude, longitude });
        setRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setIsGettingLocation(false);
      },
      (error) => {
        console.warn("Location fetch error:", error.code, error.message);
        
        let errorMessage = "Could not get your location. ";
        switch (error.code) {
          case 1:
            errorMessage += "Permission denied.";
            break;
          case 2:
            errorMessage += "Location unavailable. Make sure GPS is enabled.";
            break;
          case 3:
            errorMessage += "Request timed out.";
            break;
          default:
            errorMessage += error.message;
        }

        Alert.alert("Location Error", errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
        forceRequestLocation: true,
        forceLocationManager: Platform.OS === "android",
        showLocationDialog: true,
      }
    );
  };

  const handleConfirmLocation = () => {
  if (selectedLocation) {
    // Use the callback prop if provided
    if (onLocationSelect) {
      onLocationSelect(selectedLocation);
      return;
    }
    
    // Fallback to navigation params callback
    const routeCallback = route?.params?.onLocationSelect;
    if (routeCallback && typeof routeCallback === 'function') {
      routeCallback(selectedLocation);
      return;
    }
    
    // Get the previous screen name and navigate back with params
    const previousRoute = navigation?.getState()?.routes?.[navigation?.getState()?.index - 1];
    
    if (previousRoute) {
      const locationData = {
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        address: `${selectedLocation.latitude.toFixed(4)}, ${selectedLocation.longitude.toFixed(4)}`
      };
      
      console.log('Navigating back to:', previousRoute.name, 'with data:', locationData);
      
      // Navigate to the previous screen with the location data
      navigation?.navigate({
        name: previousRoute.name,
        params: locationData,
        merge: true
      });
    } else {
      // Fallback if we can't find previous route
      navigation?.goBack();
    }
  }
};

  const handleBack = () => {
    // Use the onBack prop if provided, otherwise use navigation
    if (onBack) {
      onBack();
    } else {
      navigation?.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={DEFAULT_REGION}
        region={region}
        onRegionChangeComplete={(r) => setRegion(r)}
        onPress={handleMapPress}
      >
        {selectedLocation && (
          <>
            <Marker coordinate={selectedLocation} />
            <Circle
              center={selectedLocation}
              radius={radius}
              strokeColor="rgba(0,122,255,0.8)"
              fillColor="rgba(0,122,255,0.25)"
            />
          </>
        )}
      </MapView>

      <TouchableOpacity 
        style={[styles.myLocationBtn, isGettingLocation && styles.disabledBtn]} 
        onPress={handleUseMyLocation}
        disabled={isGettingLocation}
      >
        <Text style={{ color: "#fff", fontSize: 20 }}>
          {isGettingLocation ? "⏳" : "📍"}
        </Text>
      </TouchableOpacity>

      <View style={styles.rangeControls}>
        <TouchableOpacity onPress={() => setRadius((r) => Math.max(20, r - 20))}>
          <Text style={styles.rangeBtn}>-</Text>
        </TouchableOpacity>
        <Text style={styles.rangeLabel}>{radius}m</Text>
        <TouchableOpacity onPress={() => setRadius((r) => Math.min(500, r + 20))}>
          <Text style={styles.rangeBtn}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.overlay}>
        <Text style={styles.instruction}>Tap the map or use your location</Text>
        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.cancelBtn} onPress={handleBack}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.confirmBtn, !selectedLocation && styles.disabledConfirm]}
            onPress={handleConfirmLocation}
            disabled={!selectedLocation}
          >
            <Text style={styles.confirmText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default MapPickerScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  overlay: { position: "absolute", bottom: 20, width: "100%", alignItems: "center" },
  instruction: { backgroundColor: "white", padding: 10, borderRadius: 8, marginBottom: 10 },
  buttonsRow: { flexDirection: "row", gap: 10 },
  cancelBtn: { backgroundColor: "#888", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  confirmBtn: { backgroundColor: "#007AFF", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  disabledConfirm: { backgroundColor: "#aac7ff" },
  disabledBtn: { backgroundColor: "#888" },
  cancelText: { color: "white" },
  confirmText: { color: "white" },
  myLocationBtn: { position: "absolute", right: 20, bottom: 130, backgroundColor: "#007AFF", padding: 14, borderRadius: 50, elevation: 6 },
  rangeControls: { position: "absolute", left: 20, bottom: 130, flexDirection: "row", alignItems: "center", backgroundColor: "#fff", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, elevation: 6 },
  rangeBtn: { fontSize: 24, paddingHorizontal: 12, fontWeight: "bold" },
  rangeLabel: { fontSize: 16, marginHorizontal: 10 },
});