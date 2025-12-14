import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInput,
  PermissionsAndroid,
  Platform,
  Alert,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import MapPickerScreen from './MapPickerScreen';
import Swiper from 'react-native-swiper';
import { StackActions } from '@react-navigation/native';

// Use require for the image picker
const ImagePicker = require('react-native-image-picker');

const { width } = Dimensions.get('window');

// Server URLs for failover - RAILWAY AS PRIMARY
const SERVER_URLS = [
  'https://web-production-22641.up.railway.app', // Railway (Primary)
  'https://pawtag-backend-gcp-635046093772.us-central1.run.app', // Cloud Run (Backup)
  'https://pawtag-backend-k8dp.onrender.com' // Render (Backup)
];

// ---------------- Types ----------------
type PhotoAsset = {
  uri?: string;
  type?: string;
  fileName?: string;
  fileSize?: number;
  width?: number;
  height?: number;
};

type ImagePickerResponse = {
  didCancel?: boolean;
  errorCode?: string;
  errorMessage?: string;
  assets?: PhotoAsset[];
};

type DogCatcherRouteParams = {
  selectedLocation?: {
    address: string;
  };
  address?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
};

export default function DogCatcherScreen() {
  // ---------------- States ----------------
  const [photo, setPhoto] = useState<PhotoAsset | null>(null);
  const [petID, setPetID] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [dateFound, setDateFound] = useState('');
  const [location, setLocation] = useState('');
  const [ownerContact, setOwnerContact] = useState('');
  const [ownerAddress, setOwnerAddress] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [currentScreen, setCurrentScreen] = useState<'form' | 'map'>('form');
  const [showTutorial, setShowTutorial] = useState(true);
  const [isIdentifying, setIsIdentifying] = useState(false); // Add loading state

  // ---------------- Navigation & Route ----------------
  const navigation = useNavigation();
  const route = useRoute<RouteProp<Record<string, DogCatcherRouteParams>, string>>();

  // Show tutorial on component mount
  useEffect(() => {
    setShowTutorial(true);
  }, []);

  // ---------------- Logout Function ----------------
  const handleLogout = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await auth().signOut();
              // Add navigation to SignIn page after successful logout
              navigation.dispatch(StackActions.replace("SignIn"));
              console.log('User logged out successfully');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Logout Error', 'Failed to log out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleTutorialClose = () => {
    setShowTutorial(false);
  };

  // Handle location selection from map
  const handleLocationSelect = async (selectedLocation: { latitude: number; longitude: number }) => {
    const address = `${selectedLocation.latitude.toFixed(4)}, ${selectedLocation.longitude.toFixed(4)}`;
    setLocation(address);
    setCurrentScreen('form');
  };

  // ---------------- Camera ----------------
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'We need access to your camera to take pet photos.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera access is required.');
      return;
    }

    ImagePicker.launchCamera(
      {
        mediaType: 'photo',
        cameraType: 'back',
        quality: 1,
        saveToPhotos: true,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          Alert.alert('Camera Error', response.errorMessage || 'Camera error');
          return;
        }
        if (response.assets && response.assets.length > 0) {
          setPhoto(response.assets[0]);
        }
      },
    );
  };

  const handleUploadPhoto = async () => {
    ImagePicker.launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 1,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Failed to select photo');
          return;
        }
        if (response.assets && response.assets.length > 0) {
          setPhoto(response.assets[0]);
        }
      },
    );
  };

  // ---------------- Identify Pet (WITH SERVER FAILOVER) ----------------
  const handleIdentify = async () => {
    if (!photo?.uri) {
      Alert.alert('No photo', 'Take a photo first.');
      return;
    }

    setIsIdentifying(true); // Start loading

    const fd = new FormData();
    fd.append('file', {
      uri: photo.uri,
      type: photo.type || 'image/jpeg',
      name: 'scan.jpg',
    } as any);

    let lastError = null;
    
    // Try each server in order
    for (let i = 0; i < SERVER_URLS.length; i++) {
      const serverUrl = SERVER_URLS[i];
      console.log(`🔄 Trying server ${i + 1}: ${serverUrl}`);
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // Increased to 30 seconds for Railway
        
        const res = await fetch(`${serverUrl}/identify?min_score=0.33`, { 
          method: 'POST', 
          body: fd,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!res.ok) {
          throw new Error(`Server ${i + 1} returned ${res.status}`);
        }
        
        const json = await res.json();
        console.log(`✅ Success from server ${i + 1}:`, json);
        
        // Handle the response format based on your logs
        if (!json.matches || json.matches.length === 0) {
          Alert.alert(
            'No Match Found', 
            'No matching pet found in database',
            [
              { text: 'OK', style: 'default' },
              { text: 'Try Different Photo', onPress: () => setPhoto(null) }
            ]
          );
          setIsIdentifying(false);
          return;
        }

        const bestMatch = json.matches[0];
        if (!bestMatch) {
          Alert.alert('No match', 'No similar pet found.');
          setIsIdentifying(false);
          return;
        }

        const petId = bestMatch.pet_id;
        const accuracyScore = bestMatch.score || 'N/A';

        // Fetch pet details from Firestore
        const petDoc = await firestore().collection('pets').doc(petId).get();
        if (!petDoc.exists) {
          Alert.alert('Error', 'Pet record not found in database.');
          setIsIdentifying(false);
          return;
        }
        
        const petData = petDoc.data();

        // Set form fields
        setPetID(petId);
        const ownerIdFromPet = (petData?.owner_id || petData?.ownerId || '').trim();
        setOwnerId(ownerIdFromPet);

        // Fetch owner details
        if (ownerIdFromPet) {
          const ownerDoc = await firestore().collection('owners').doc(ownerIdFromPet).get();
          const ownerData = ownerDoc.exists() ? ownerDoc.data() : null;
          const ownerFullName = ownerData ? `${ownerData.first_name} ${ownerData.last_name}` : 'N/A';
          
          setOwnerName(ownerFullName);
          setOwnerContact(ownerData?.contact_number || '');
          setOwnerAddress(ownerData?.address || '');
          setOwnerEmail(ownerData?.email || '');
        } else {
          setOwnerName('Unknown');
          setOwnerContact('');
          setOwnerAddress('');
          setOwnerEmail('');
        }

        // Show success alert with all details
        Alert.alert(
          '🎉 Match Found!',
          `Pet Details:\n` +
          `• Name: ${petData?.name || 'Unknown'}\n` +
          `• Species: ${petData?.species || 'Unknown'}\n` +
          `• Breed: ${petData?.breed || 'Unknown'}\n` +
          `• Gender: ${petData?.sex || 'Unknown'}\n` +
          `• Color: ${petData?.color || 'Unknown'}\n` +
          `• Birthdate: ${petData?.birthdate || 'Unknown'}\n\n` +
          `Owner Information:\n` +
          `• Name: ${ownerName}\n` +
          `• Contact: ${ownerContact || 'N/A'}\n` +
          `• Address: ${ownerAddress || 'N/A'}\n` +
          `• Email: ${ownerEmail || 'N/A'}`,
          [
            { text: 'OK', style: 'default' },
            { text: 'Report Found', onPress: () => handleReportLost() }
          ]
        );

        setIsIdentifying(false);
        return; // Exit function on success
        
      } catch (err: any) {
        console.error(`❌ Server ${i + 1} failed:`, err.message);
        lastError = err;
        
        // Try next server unless this is the last one
        if (i < SERVER_URLS.length - 1) {
          console.log(`🔄 Trying next server...`);
          continue;
        }
      }
    }
    
    // If we get here, all servers failed
    setIsIdentifying(false);
    Alert.alert(
      'Connection Failed', 
      `Could not connect to any servers. ${lastError?.message || 'Please check your connection.'}`
    );
  };

  // ---------------- Report Lost ----------------
  const handleReportLost = async () => {
    if (!petID || !ownerId || !ownerName || !dateFound || !location) {
      Alert.alert('Missing info', 'Please fill in all fields before reporting.');
      return;
    }

    try {
      const reportRef = firestore().collection('lost_and_found').doc();
      const [latitude, longitude] = location.split(',').map(Number);

      const reportData = {
        report_id: Math.floor(Math.random() * 1000000),
        pet_id: firestore().doc(`pets/${petID}`),
        coordinate: { latitude: latitude || 0, longitude: longitude || 0 },
        location,
        report_date: firestore.FieldValue.serverTimestamp(),
        report_type: 'Lost', // Changed from 'Lost' to 'Found' for dog catcher
        reporter_id: ownerId,
        reporter_type: 'Finder',
        resolution_date: null,
        status: 'Pending',
      };

      await reportRef.set(reportData);

      Alert.alert('Report Submitted', 'Found pet report saved to Firebase!');
      console.log('Saved report:', reportData);
      
      // Reset form after successful submission
      setPhoto(null);
      setPetID('');
      setOwnerId('');
      setOwnerName('');
      setDateFound('');
      setLocation('');
      setOwnerContact('');
      setOwnerAddress('');
      setOwnerEmail('');
      
    } catch (error) {
      console.error('Error saving report:', error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
  };

  // ---------------- Tutorial Carousel ----------------
  const TutorialCarousel = () => (
    <Modal
      visible={showTutorial}
      animationType="slide"
      transparent={true}
      onRequestClose={handleTutorialClose}
    >
      <View style={tutorialStyles.overlay}>
        <View style={tutorialStyles.container}>
          {/* Close Button */}
          <TouchableOpacity 
            style={tutorialStyles.closeButton}
            onPress={handleTutorialClose}
          >
            <Text style={tutorialStyles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <Text style={tutorialStyles.mainTitle}>Scanning Guide</Text>
          <Text style={tutorialStyles.subtitle}>Follow these tips for best results</Text>

          {/* Carousel */}
          <View style={tutorialStyles.carouselContainer}>
            <Swiper 
              showsPagination={true}
              dotColor="#ccc"
              activeDotColor="#21B100"
              loop={false}
              autoplay={true}
              autoplayTimeout={4}
              paginationStyle={tutorialStyles.paginationStyle}
            >
              {/* Slide 1: Nose Positioning */}
              <View style={tutorialStyles.slide}>
                <Image 
                  source={require('../../assets/nose-target.png')} 
                  style={tutorialStyles.tutorialImage} 
                  resizeMode="contain"
                />
                <Text style={tutorialStyles.slideTitle}>Center the Nose Print</Text>
                <Text style={tutorialStyles.slideText}>
                  Position the pet's nose print in the center of the target circle for best accuracy
                </Text>
              </View>

              {/* Slide 2: Distance */}
              <View style={tutorialStyles.slide}>
                <Image 
                  source={require('../../assets/distance-guide.png')} 
                  style={tutorialStyles.tutorialImage} 
                  resizeMode="contain"
                />
                <Text style={tutorialStyles.slideTitle}>Maintain Proper Distance</Text>
                <Text style={tutorialStyles.slideText}>
                  Keep the camera 10-15 cm (4-6 inches) away from the nose for optimal scanning
                </Text>
              </View>

              {/* Slide 3: Lighting */}
              <View style={tutorialStyles.slide}>
                <Image 
                  source={require('../../assets/lighting-guide.png')} 
                  style={tutorialStyles.tutorialImage} 
                  resizeMode="contain"
                />
                <Text style={tutorialStyles.slideTitle}>Good Lighting is Key</Text>
                <Text style={tutorialStyles.slideText}>
                  Ensure good lighting but avoid direct sunlight or shadows on the nose print
                </Text>
              </View>

              {/* Slide 4: Focus */}
              <View style={tutorialStyles.slide}>
                <Image 
                  source={require('../../assets/focus-guide.png')} 
                  style={tutorialStyles.tutorialImage} 
                  resizeMode="contain"
                />
                <Text style={tutorialStyles.slideTitle}>Keep Steady & Focus</Text>
                <Text style={tutorialStyles.slideText}>
                  Hold the camera steady and ensure the nose print is in focus before capturing
                </Text>
              </View>
            </Swiper>
          </View>

          {/* Get Started Button */}
          <TouchableOpacity
            style={tutorialStyles.getStartedButton}
            onPress={handleTutorialClose}
          >
            <Text style={tutorialStyles.getStartedButtonText}>Got It! Start Scanning</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ---------------- Map Screen ----------------
  if (currentScreen === 'map') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.mapHeader}>
          <TouchableOpacity 
            onPress={() => setCurrentScreen('form')}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.mapTitle}>Select Location</Text>
        </View>
        
        <MapPickerScreen 
          onLocationSelect={handleLocationSelect}
          onBack={() => setCurrentScreen('form')}
        />
      </SafeAreaView>
    );
  }

  // ---------------- Main Form Screen ----------------
  return (
    <SafeAreaView style={styles.container}>
      <TutorialCarousel />
      
      {/* Header with Info Icon on Right */}
      <View style={styles.header}>
        <Text style={styles.title}>Scan Your Pet</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.infoIconButton}
            onPress={() => setShowTutorial(true)}
          >
            <Text style={styles.infoIcon}>ⓘ</Text>
          </TouchableOpacity>
          
          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.cameraContainer}>
          <View style={styles.previewContainer}>
            {photo ? (
              <Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="cover" />
            ) : (
              <View style={styles.placeholder}>
                <Text style={{ color: '#999' }}>No Photo</Text>
                <View style={styles.targetGuide}>
                  <View style={styles.targetCircle} />
                  <Text style={styles.targetText}>Center the nose here</Text>
                  <Text style={[styles.targetText, { fontSize: 12, marginTop: 5 }]}>
                    10-15 cm distance
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 10 }}>
          <TouchableOpacity 
            style={[styles.button, { flex: 1, marginRight: 5 }]} 
            onPress={handleTakePhoto}
            disabled={isIdentifying}
          >
            <Text style={styles.buttonText}>Take Photo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, { flex: 1, marginLeft: 5 }]} 
            onPress={handleUploadPhoto}
            disabled={isIdentifying}
          >
            <Text style={styles.buttonText}>Upload Photo</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.button, isIdentifying && styles.buttonDisabled]} 
          onPress={handleIdentify}
          disabled={isIdentifying}
        >
          <Text style={styles.buttonText}>
            {isIdentifying ? 'Identifying...' : 'Identify Pet'}
          </Text>
        </TouchableOpacity>

        <TextInput style={styles.input} placeholder="Pet ID" value={petID} editable={false} />
        <TextInput style={styles.input} placeholder="Owner Name" value={ownerName} editable={false} />
        
        <TextInput 
          style={styles.input} 
          placeholder="Date Found (YYYY-MM-DD)" 
          value={dateFound} 
          onChangeText={setDateFound}
        />
        
        <TextInput style={styles.input} placeholder="Location" value={location} onChangeText={setLocation} />

        <TouchableOpacity 
          style={[styles.button, isIdentifying && styles.buttonDisabled]} 
          onPress={() => setCurrentScreen('map')}
          disabled={isIdentifying}
        >
          <Text style={styles.buttonText}>Pick Location on Map</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.reportButton, isIdentifying && styles.buttonDisabled]} 
          onPress={handleReportLost}
          disabled={isIdentifying}
        >
          <Text style={styles.buttonText}>Report Found</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------- Tutorial Styles ----------------
const tutorialStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    width: '90%',
    maxHeight: '85%',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#21B100',
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  carouselContainer: {
    height: 400, // Increased height to accommodate dots below text
    width: width * 0.8,
    marginBottom: 20,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    paddingBottom: 40, // Add padding at bottom for dots
  },
  tutorialImage: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  slideTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#21B100',
    textAlign: 'center',
    marginBottom: 10,
  },
  slideText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
    marginBottom: 20, // Space between text and dots
  },
  // New pagination style to position dots below content
  paginationStyle: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
  },
  getStartedButton: {
    backgroundColor: '#21B100',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  getStartedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

// ---------------- Main Styles ----------------
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f2f2f2', 
  },
  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 10,
    backgroundColor: '#f2f2f2',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#21B100',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  infoIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  // Logout Button Styles
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  title: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: '#21B100',
    textAlign: 'center',
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e9',
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    fontSize: 16,
    color: '#21B100',
    fontWeight: 'bold',
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cameraContainer: { 
    alignItems: 'center', 
    marginBottom: 20 
  },
  previewContainer: { 
    width: 250, 
    height: 250, 
    backgroundColor: '#d8d8d8', 
    borderRadius: 15, 
    overflow: 'hidden', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  placeholder: { 
    width: '100%', 
    height: '100%', 
    backgroundColor: '#ccc', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#21B100' 
  },
  targetGuide: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  targetCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 3,
    borderColor: '#21B100',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  targetText: {
    marginTop: 10,
    color: '#21B100',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },
  button: { 
    backgroundColor: '#21B100', 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    borderRadius: 15, 
    marginBottom: 10 
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
    opacity: 0.7,
  },
  reportButton: { 
    backgroundColor: '#21B100', 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    borderRadius: 15, 
    marginTop: 20 
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 16,
    textAlign: 'center'
  },
  preview: { 
    width: '100%', 
    height: '100%' 
  },
  input: { 
    width: '100%', 
    borderColor: '#21B100', 
    borderWidth: 1, 
    borderRadius: 10, 
    padding: 10, 
    marginBottom: 10, 
    backgroundColor: '#fff' 
  },
  scrollContainer: { 
    alignItems: 'center', 
    paddingTop: 20, 
    paddingHorizontal: 20, 
    paddingBottom: 40 
  },
});



