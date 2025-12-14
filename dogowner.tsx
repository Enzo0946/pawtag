import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  FlatList,
  Alert,
  ActivityIndicator,
  Dimensions,
  Modal,
  PermissionsAndroid,  // Add this
  Platform,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";
import { dogOwnerStyles as styles } from "../styles/style";
import MapScreen from "./mapscreen";
import { useNavigation, StackActions } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Carousel from "react-native-snap-carousel";
import { Timestamp } from "firebase/firestore";

import { db, authInstance as auth, storageInstance } from "../firebaseConfig";
import { onValue, ref as rtdbRef } from "@react-native-firebase/database";

import firestore from "@react-native-firebase/firestore";
import MapView, { Marker } from 'react-native-maps';
import MapPickerScreen from './MapPickerScreen';
import { launchImageLibrary, launchCamera, ImagePickerResponse, Asset } from 'react-native-image-picker';
// Image resolver function
// Image resolver function
async function resolveImage(path?: string): Promise<string> {
  if (!path) return "https://placekitten.com/200/200";
  if (path.startsWith("http")) return path;
  try {
    const cleanPath = path.split(".app/")[1] || path;
    const fileRef = storageInstance.ref(cleanPath);  // Use storageInstance, not storage
    return await fileRef.getDownloadURL();
  } catch (err) {
    console.error('Error resolving image:', err);
    return "https://placekitten.com/200/200";
  }
}

console.log("✅ dogowner.tsx loaded Firebase DB:", db ? "OK" : "MISSING");

type RootStackParamList = {
  SignIn: undefined;
  dogcatcher: undefined;
  dogowner: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Tab = createBottomTabNavigator();
const { width: screenWidth } = Dimensions.get('window');

type PhotoAsset = {
  uri?: string;
  type?: string;
  fileName?: string;
  fileSize?: number;
  width?: number;
  height?: number;
};

// Define User Profile type
interface UserProfile {
  displayName?: string;
  email?: string;
  photoURL?: string;
  phoneNumber?: string;
  address?: string;
}




type Pet = {
  id: string;
  name: string;
  breed: string;
  species?: "dog" | "cat";
  image_path?: string;
  age?: string;
  sex?: string; 
  weight?: string;
  gender?: string;
  dateLost?: string;
  location?: string;
  owner_id?: string;
  reserved_by_name?: string;
  owner_first_name?: string;
  owner_last_name?: string;
  reserved_at?: Timestamp;
  email?: string;
  ownerId?: string; 
  contact_number?: string;
  description?: string;
  adopter_name?: string;
  adopter_contact?: string;
  adopter_address?: string;
  adopter_email?: string;
  adoption_status?: AdoptionStatus;
  registration_status?: string;
  report_type?: string;
  status?: string;
  coordinate?: {
    latitude: number;
    longitude: number;
  };
};

function ImageWithLoading({ uri, style }: { uri: string; style: any }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const finalUri = error || !uri ? "https://placekitten.com/200/200" : uri;

  return (
    <View style={style}>
      {loading && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f3f4f6',
          borderRadius: (style && style.borderRadius) || 0,
        }}>
          <ActivityIndicator size="small" color="#21B100" />
        </View>
      )}
      <Image
        source={{ uri: finalUri }}
        style={[StyleSheet.absoluteFillObject, style]}
        onLoadEnd={() => setLoading(false)}
        onError={() => { setError(true); setLoading(false); }}
      />
    </View>
  );
}

// Define all possible adoption statuses
type AdoptionStatus = "pending" | "approved" | "available" | "reserved" | "adopted";

// Pet Details Modal Component
// Pet Details Modal Component with Medical Records
function PetDetailsModal({ pet, visible, onClose }: { pet: Pet | null; visible: boolean; onClose: () => void }) {
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [vaccinations, setVaccinations] = useState<any[]>([]);
  const [dewormingRecords, setDewormingRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'medical' | 'vaccinations' | 'deworming'>('details');

  // Fetch medical records when modal opens
  useEffect(() => {
    if (visible && pet) {
      fetchPetRecords();
    } else {
      // Reset states when modal closes
      setMedicalRecords([]);
      setVaccinations([]);
      setDewormingRecords([]);
      setActiveTab('details');
    }
  }, [visible, pet]);

  const fetchPetRecords = async () => {
    if (!pet) return;
    
    setLoading(true);
    try {
      // Fetch medical records
      const medicalSnapshot = await firestore()
        .collection('medical_records')
        .where('petId', '==', pet.id)
        .get();
      
      const medicalData = medicalSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMedicalRecords(medicalData);

      // Fetch vaccinations
      const vaccinationSnapshot = await firestore()
        .collection('vaccinations')
        .where('petId', '==', pet.id)
        .get();
      
      const vaccinationData = vaccinationSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVaccinations(vaccinationData);

      // Fetch deworming records
      const dewormingSnapshot = await firestore()
        .collection('deworming')
        .where('petId', '==', pet.id)
        .get();
      
      const dewormingData = dewormingSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDewormingRecords(dewormingData);

    } catch (error) {
      console.error('Error fetching pet records:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!pet) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={detailStyles.modalOverlay}>
        <View style={detailStyles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Close Button */}
            <TouchableOpacity style={detailStyles.closeButton} onPress={onClose}>
              <Text style={detailStyles.closeButtonText}>✕</Text>
            </TouchableOpacity>

            {/* Pet Image */}
            <ImageWithLoading
              uri={pet.image_path || ""}
              style={detailStyles.petImage}
            />

            {/* Pet Name */}
            <Text style={detailStyles.petName}>{pet.name}</Text>

            {/* Tab Navigation */}
            <View style={detailStyles.tabContainer}>
              <TouchableOpacity
                style={[detailStyles.tab, activeTab === 'details' && detailStyles.activeTab]}
                onPress={() => setActiveTab('details')}
              >
                <Text style={[detailStyles.tabText, activeTab === 'details' && detailStyles.activeTabText]}>
                  Details
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[detailStyles.tab, activeTab === 'medical' && detailStyles.activeTab]}
                onPress={() => setActiveTab('medical')}
              >
                <Text style={[detailStyles.tabText, activeTab === 'medical' && detailStyles.activeTabText]}>
                  Medical {medicalRecords.length > 0 && `(${medicalRecords.length})`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[detailStyles.tab, activeTab === 'vaccinations' && detailStyles.activeTab]}
                onPress={() => setActiveTab('vaccinations')}
              >
                <Text style={[detailStyles.tabText, activeTab === 'vaccinations' && detailStyles.activeTabText]}>
                  Vaccines {vaccinations.length > 0 && `(${vaccinations.length})`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[detailStyles.tab, activeTab === 'deworming' && detailStyles.activeTab]}
                onPress={() => setActiveTab('deworming')}
              >
                <Text style={[detailStyles.tabText, activeTab === 'deworming' && detailStyles.activeTabText]}>
                  Deworming {dewormingRecords.length > 0 && `(${dewormingRecords.length})`}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content based on active tab */}
            {activeTab === 'details' && <PetDetailsTab pet={pet} />}
            {activeTab === 'medical' && <MedicalRecordsTab records={medicalRecords} loading={loading} />}
            {activeTab === 'vaccinations' && <VaccinationsTab records={vaccinations} loading={loading} />}
            {activeTab === 'deworming' && <DewormingTab records={dewormingRecords} loading={loading} />}

            {/* Action Buttons */}
            <View style={detailStyles.buttonContainer}>
              <TouchableOpacity
                style={[detailStyles.actionButton, { backgroundColor: "#21B100" }]}
                onPress={onClose}
              >
                <Text style={detailStyles.actionButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// Pet Details Tab Component
function PetDetailsTab({ pet }: { pet: Pet }) {
  return (
    <View>
      {/* Pet Basic Info */}
      <View style={detailStyles.infoSection}>
        <View style={detailStyles.infoRow}>
          <Text style={detailStyles.infoLabel}>Species:</Text>
          <Text style={detailStyles.infoValue}>{pet.species || "N/A"}</Text>
        </View>
        <View style={detailStyles.infoRow}>
          <Text style={detailStyles.infoLabel}>Breed:</Text>
          <Text style={detailStyles.infoValue}>{pet.breed || "N/A"}</Text>
        </View>
        {pet.age && (
          <View style={detailStyles.infoRow}>
            <Text style={detailStyles.infoLabel}>Age:</Text>
            <Text style={detailStyles.infoValue}>{pet.age}</Text>
          </View>
        )}
        {(pet.sex || pet.gender) && (
          <View style={detailStyles.infoRow}>
            <Text style={detailStyles.infoLabel}>Gender:</Text>
            <Text style={detailStyles.infoValue}>{pet.sex || pet.gender}</Text>
          </View>
        )}
        {pet.weight && (
          <View style={detailStyles.infoRow}>
            <Text style={detailStyles.infoLabel}>Weight:</Text>
            <Text style={detailStyles.infoValue}>{pet.weight}</Text>
          </View>
        )}
        {pet.registration_status && (
          <View style={detailStyles.infoRow}>
            <Text style={detailStyles.infoLabel}>Status:</Text>
            <Text style={[
              detailStyles.infoValue,
              { color: pet.registration_status === "approved" ? "#21B100" : "#FFA500" }
            ]}>
              {pet.registration_status}
            </Text>
          </View>
        )}
      </View>

      {/* Owner Information */}
      {(pet.owner_first_name || pet.owner_last_name || pet.email || pet.contact_number) && (
        <View style={detailStyles.section}>
          <Text style={detailStyles.sectionTitle}>Owner Information</Text>
          {(pet.owner_first_name || pet.owner_last_name) && (
            <View style={detailStyles.infoRow}>
              <Text style={detailStyles.infoLabel}>Name:</Text>
              <Text style={detailStyles.infoValue}>
                {`${pet.owner_first_name || ""} ${pet.owner_last_name || ""}`.trim()}
              </Text>
            </View>
          )}
          {pet.email && (
            <View style={detailStyles.infoRow}>
              <Text style={detailStyles.infoLabel}>Email:</Text>
              <Text style={detailStyles.infoValue}>{pet.email}</Text>
            </View>
          )}
          {pet.contact_number && (
            <View style={detailStyles.infoRow}>
              <Text style={detailStyles.infoLabel}>Contact:</Text>
              <Text style={detailStyles.infoValue}>{pet.contact_number}</Text>
            </View>
          )}
        </View>
      )}

      {/* Description */}
      {pet.description && (
        <View style={detailStyles.section}>
          <Text style={detailStyles.sectionTitle}>Description</Text>
          <Text style={detailStyles.descriptionText}>{pet.description}</Text>
        </View>
      )}
    </View>
  );
}

// Medical Records Tab Component
function MedicalRecordsTab({ records, loading }: { records: any[], loading: boolean }) {
  if (loading) {
    return (
      <View style={detailStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#21B100" />
        <Text style={detailStyles.loadingText}>Loading medical records...</Text>
      </View>
    );
  }

  if (records.length === 0) {
    return (
      <View style={detailStyles.noRecordsContainer}>
        <Text style={detailStyles.noRecordsText}>No medical records found</Text>
        <Text style={detailStyles.noRecordsSubText}>N/A - Medical Records</Text>
      </View>
    );
  }

  return (
    <View style={detailStyles.recordsContainer}>
      <Text style={detailStyles.sectionTitle}>Medical Records ({records.length})</Text>
      {records.map((record, index) => (
        <View key={record.id} style={detailStyles.recordCard}>
          <Text style={detailStyles.recordTitle}>
            Examination #{index + 1} - {record.date_of_examination || 'No date'}
          </Text>
          
          <View style={detailStyles.recordGrid}>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Temperature:</Text>
              <Text style={detailStyles.recordValue}>{record.temperature || 'N/A'}°C</Text>
            </View>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Heart Rate:</Text>
              <Text style={detailStyles.recordValue}>{record.heart_rate || 'N/A'} bpm</Text>
            </View>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Respiratory Rate:</Text>
              <Text style={detailStyles.recordValue}>{record.respiratory_rate || 'N/A'} bpm</Text>
            </View>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Weight:</Text>
              <Text style={detailStyles.recordValue}>{record.weight || 'N/A'} kg</Text>
            </View>
          </View>

          {record.definitive_diagnosis && record.definitive_diagnosis !== 'none' && (
            <View style={detailStyles.recordSection}>
              <Text style={detailStyles.recordSectionTitle}>Diagnosis</Text>
              <Text style={detailStyles.recordSectionText}>{record.definitive_diagnosis}</Text>
            </View>
          )}

          {record.treatment_plan && record.treatment_plan !== 'none' && (
            <View style={detailStyles.recordSection}>
              <Text style={detailStyles.recordSectionTitle}>Treatment Plan</Text>
              <Text style={detailStyles.recordSectionText}>{record.treatment_plan}</Text>
            </View>
          )}

          {record.current_medications && record.current_medications !== 'none' && (
            <View style={detailStyles.recordSection}>
              <Text style={detailStyles.recordSectionTitle}>Current Medications</Text>
              <Text style={detailStyles.recordSectionText}>{record.current_medications}</Text>
            </View>
          )}

          <Text style={detailStyles.recordDate}>
            Examined on: {record.created_at?.toDate?.().toLocaleDateString() || 'Unknown date'}
          </Text>
        </View>
      ))}
    </View>
  );
}

// Vaccinations Tab Component
function VaccinationsTab({ records, loading }: { records: any[], loading: boolean }) {
  if (loading) {
    return (
      <View style={detailStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#21B100" />
        <Text style={detailStyles.loadingText}>Loading vaccination records...</Text>
      </View>
    );
  }

  if (records.length === 0) {
    return (
      <View style={detailStyles.noRecordsContainer}>
        <Text style={detailStyles.noRecordsText}>No vaccination records found</Text>
        <Text style={detailStyles.noRecordsSubText}>N/A - Vaccinations</Text>
      </View>
    );
  }

  return (
    <View style={detailStyles.recordsContainer}>
      <Text style={detailStyles.sectionTitle}>Vaccination Records ({records.length})</Text>
      {records.map((record) => (
        <View key={record.id} style={detailStyles.recordCard}>
          <View style={detailStyles.vaccineHeader}>
            <Text style={detailStyles.vaccineType}>{record.vaccine_type || 'Unknown Vaccine'}</Text>
            <View style={[
              detailStyles.statusBadge,
              { backgroundColor: isVaccineExpired(record.expiration_date) ? '#ff6b6b' : '#21B100' }
            ]}>
              <Text style={detailStyles.statusBadgeText}>
                {isVaccineExpired(record.expiration_date) ? 'Expired' : 'Active'}
              </Text>
            </View>
          </View>

          <View style={detailStyles.recordGrid}>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Vaccine Date:</Text>
              <Text style={detailStyles.recordValue}>
                {record.vaccine_date?.toDate?.().toLocaleDateString() || 'N/A'}
              </Text>
            </View>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Expiration:</Text>
              <Text style={detailStyles.recordValue}>
                {record.expiration_date?.toDate?.().toLocaleDateString() || 'N/A'}
              </Text>
            </View>
          </View>

          {record.administered_by && (
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Administered By:</Text>
              <Text style={detailStyles.recordValue}>{record.administered_by}</Text>
            </View>
          )}

          {record.id_number && (
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>ID Number:</Text>
              <Text style={detailStyles.recordValue}>{record.id_number}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

// Deworming Tab Component
function DewormingTab({ records, loading }: { records: any[], loading: boolean }) {
  if (loading) {
    return (
      <View style={detailStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#21B100" />
        <Text style={detailStyles.loadingText}>Loading deworming records...</Text>
      </View>
    );
  }

  if (records.length === 0) {
    return (
      <View style={detailStyles.noRecordsContainer}>
        <Text style={detailStyles.noRecordsText}>No deworming records found</Text>
        <Text style={detailStyles.noRecordsSubText}>N/A - Deworming</Text>
      </View>
    );
  }

  return (
    <View style={detailStyles.recordsContainer}>
      <Text style={detailStyles.sectionTitle}>Deworming Records ({records.length})</Text>
      {records.map((record) => (
        <View key={record.id} style={detailStyles.recordCard}>
          <Text style={detailStyles.dewormingMedication}>
            {record.deworming_medication || 'Unknown Medication'}
          </Text>

          <View style={detailStyles.recordGrid}>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Date:</Text>
              <Text style={detailStyles.recordValue}>{record.date_of_deworming || 'N/A'}</Text>
            </View>
            <View style={detailStyles.recordItem}>
              <Text style={detailStyles.recordLabel}>Dosage:</Text>
              <Text style={detailStyles.recordValue}>{record.dosage || 'N/A'}</Text>
            </View>
          </View>

          <Text style={detailStyles.recordDate}>
            Recorded on: {record.created_at?.toDate?.().toLocaleDateString() || 'Unknown date'}
          </Text>
        </View>
      ))}
    </View>
  );
}

// Helper function to check if vaccine is expired
function isVaccineExpired(expirationDate: any): boolean {
  if (!expirationDate) return false;
  
  const expDate = expirationDate.toDate ? expirationDate.toDate() : new Date(expirationDate);
  const today = new Date();
  
  return expDate < today;
}





function HomeScreen() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [adoptablePets, setAdoptablePets] = useState<Pet[]>([]);
  const [lostPets, setLostPets] = useState<Pet[]>([]);
  const [search, setSearch] = useState("");
  const [currentScreen, setCurrentScreen] = useState<"home" | "map" | "allPets" | "lostPets">("home");
  const [selectedPetLocation, setSelectedPetLocation] = useState<any>(null);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [showPetDetails, setShowPetDetails] = useState(false);
const [photo, setPhoto] = useState<PhotoAsset | null>(null);
const [identifying, setIdentifying] = useState(false);
const SERVER_URLS = ['https://web-production-22641.up.railway.app'];
  // Handler to show pet details - works from both home screen and all pets screen
  const handleViewPetDetails = (pet: Pet) => {
    setSelectedPet(pet);
    setShowPetDetails(true);
  };
// ADD TAKE PHOTO FUNCTION
const handleTakePhoto = async () => {
  const hasPermission = await requestCameraPermission();
  if (!hasPermission) {
    Alert.alert('Permission Denied', 'Camera access is required.');
    return;
  }

  launchCamera(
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
        handleIdentifyPet(response.assets[0]); // Auto-identify after taking photo
      }
    },
  );
};

// ADD UPLOAD PHOTO FUNCTION
const handleUploadPhoto = async () => {
  launchImageLibrary(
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
        handleIdentifyPet(response.assets[0]); // Auto-identify after uploading
      }
    },
  );
};

// ADD IDENTIFY PET FUNCTION
const handleIdentifyPet = async (selectedPhoto?: PhotoAsset) => {
  const photoToUse = selectedPhoto || photo;
  
  if (!photoToUse?.uri) {
    Alert.alert('No photo', 'Please take or upload a photo first.');
    return;
  }

  setIdentifying(true);
  try {
    const fd = new FormData();
    fd.append('file', {
      uri: photoToUse.uri,
      type: photoToUse.type || 'image/jpeg',
      name: 'scan.jpg',
    } as any);

    const res = await fetch(`${SERVER_URLS[0]}/identify`, { method: 'POST', body: fd });
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    const json = await res.json();

    const best = json.matches?.[0];
    if (!best) {
      Alert.alert('No match', 'No similar pet found in our database.');
      return;
    }

    const accuracyScore = best.score || 'N/A';

    // Fetch pet details from Firestore
    const petDoc = await firestore().collection('pets').doc(best.pet_id).get();
    if (!petDoc.exists) {
      Alert.alert('Error', 'Pet record not found.');
      return;
    }
    const petData = petDoc.data();

    // Fetch owner details
    const ownerIdFromPet = (petData?.owner_id || petData?.ownerId || '').trim();
    const ownerDoc = await firestore().collection('owners').doc(ownerIdFromPet).get();
    const ownerData = ownerDoc.exists() ? ownerDoc.data() : null;
    const ownerFullName = ownerData ? `${ownerData.first_name} ${ownerData.last_name}` : 'N/A';

    // Show identification results
    Alert.alert(
      'Pet Identified! 🎉',
      `Pet Name: ${petData?.name || 'Unknown'}\n` +
      `Species: ${petData?.species || 'Unknown'}\n` +
      `Breed: ${petData?.breed || 'Unknown'}\n` +
      `Gender: ${petData?.sex || 'Unknown'}\n` +
      `Color: ${petData?.color || 'Unknown'}\n` +
      `Birthdate: ${petData?.birthdate || 'Unknown'}\n\n` +
      `Owner Info:\n` +
      `Name: ${ownerFullName}\n` +
      `Contact: ${ownerData?.contact_number || 'N/A'}\n` +
      `Address: ${ownerData?.address || 'N/A'}\n` +
      `Email: ${ownerData?.email || 'N/A'}\n\n` +
      
      [
        {
          text: 'OK',
          style: 'default'
        }
      ]
    );

  } catch (err: any) {
    console.error('Identify error:', err);
    Alert.alert('Identification Failed', err.message || 'Could not identify pet. Please try again.');
  } finally {
    setIdentifying(false);
  }
};
  // Handler to close pet details
  const handleClosePetDetails = () => {
    setShowPetDetails(false);
    setSelectedPet(null);
  };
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
  // Fetch pets (only owned by current user)
  // Fetch ALL pets from the database (simple version)
  useEffect(() => {
    const unsubscribe = firestore()
      .collection("pets")
      .onSnapshot(
        async (snapshot) => {
          const petList: Pet[] = await Promise.all(
            snapshot.docs.map(async (doc) => {
              const data = doc.data();
              return {
                id: doc.id,
                ...data,
                image_path: await resolveImage(data.image_path),
              } as Pet;
            })
          );
          setPets(petList);
        },
        (error) => {
          console.error("❌ Error fetching all pets:", error);
        }
      );

    return () => unsubscribe();
  }, []);

  // --- Fetch adoptions (Firestore) ---
  useEffect(() => {
    const unsubscribe = firestore()
      .collection("adoptions")
      .onSnapshot(async (snapshot) => {
        const parsed: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const pet = { id: doc.id, ...doc.data() } as Pet;
            return {
              ...pet,
              image_path: await resolveImage(pet.image_path),
            };
          })
        );
        setAdoptablePets(parsed);
      });

    return () => unsubscribe();
  }, []);

  // --- Fetch lost pets (Firestore) ---
  useEffect(() => {
    const unsubscribe = firestore()
      .collection("lost_and_found")
      .where("report_type", "==", "Lost")
      .where("status", "==", "Pending")
      .onSnapshot(async (snapshot) => {
        console.log("🏠 HOME: Lost reports found:", snapshot.size);
        
        const parsed: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const data = doc.data();
            console.log("🏠 HOME: Report data:", data);
            
            // Fetch the actual pet details from the pet_id reference
            let petData: any = {};
            if (data.pet_id) {
              try {
                let petDoc;
                if (typeof data.pet_id === 'string') {
                  console.log("🏠 HOME: pet_id is string:", data.pet_id);
                  const petId = data.pet_id.split('/').pop();
                  console.log("🏠 HOME: Extracted pet ID:", petId);
                  petDoc = await firestore().collection('pets').doc(petId).get();
                } else if (data.pet_id.get) {
                  console.log("🏠 HOME: pet_id is reference, using .get()");
                  petDoc = await data.pet_id.get();
                }

                if (petDoc && petDoc.exists) {
                  petData = petDoc.data();
                  console.log("🏠 HOME: Pet data fetched:", petData);
                  console.log("🏠 HOME: Pet image_path:", petData.image_path);
                } else {
                  console.log("🏠 HOME: Pet doc doesn't exist");
                }
              } catch (error) {
                console.error("🏠 HOME: Error fetching pet:", error);
              }
            }

            const resolvedImage = await resolveImage(petData.image_path || "");
            console.log("🏠 HOME: Resolved image URL:", resolvedImage);

            // Combine lost_and_found data with pet data
            return {
              id: doc.id,
              name: petData.name || "Unknown",
              breed: petData.breed || "Unknown",
              species: petData.species || "dog",
              location: data.location || "Unknown",
              coordinate: data.coordinate,
              dateLost: data.report_date 
                ? new Date(data.report_date.seconds * 1000).toLocaleDateString()
                : "Unknown",
              image_path: resolvedImage,
            } as Pet;
          })
        );
        
        console.log("🏠 HOME: Final parsed pets:", parsed);
        setLostPets(parsed);
      });

    return () => unsubscribe();
  }, []);

  // --- Map functions ---
  const handleShowMap = (petId: string) => {
    const pet = lostPets.find((p) => p.id === petId);
    if (!pet) return;

    if (pet.coordinate?.latitude && pet.coordinate?.longitude) {
      setSelectedPetLocation({
        id: pet.id,
        name: pet.name,
        lastSeen: pet.location || "Unknown location",
        dateLost: pet.dateLost || "Unknown date",
        coordinate: pet.coordinate,
        imageUri: pet.image_path,
      });
      setCurrentScreen("map");
    } else {
      Alert.alert(
        "Location not available",
        "This pet has no coordinates saved. You can still see the card."
      );
    }
  };

  const handleBackFromMap = () => {
    setCurrentScreen("home");
    setSelectedPetLocation(null);
  };

  // --- If map screen ---
  if (currentScreen === "map") {
    return (
      <MapScreen petLocation={selectedPetLocation} onBack={handleBackFromMap} />
    );
  }

  // --- If All Pets screen ---
  if (currentScreen === "allPets") {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <View style={{ padding: 20 }}>
          <TouchableOpacity 
            onPress={() => setCurrentScreen("home")}
            style={{ marginBottom: 20 }}
          >
            <Text style={{ fontSize: 18, color: "#21B100", fontWeight: "bold" }}>← Back</Text>
          </TouchableOpacity>
          
          <Text style={styles.adoptionHeadline}>All Registered Pets</Text>
          
          <FlatList
            data={pets}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={{ paddingBottom: 20 }}
            columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 15 }}
            renderItem={({ item }) => (
              <View style={{
                width: "48%",
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 5,
              }}>
                <ImageWithLoading
                  uri={item.image_path || ""}
                  style={{ width: "100%", height: 120, borderRadius: 10 }}
                />
                <Text style={{ fontWeight: "bold", fontSize: 16, marginTop: 8, textAlign: "center" }}>
                  {item.name}
                </Text>
                <Text style={{ color: "#555", textAlign: "center", fontSize: 14 }}>
                  {item.species} • {item.breed}
                </Text>
                <TouchableOpacity
                  style={{
                    marginTop: 10,
                    backgroundColor: "#21B100",
                    paddingVertical: 6,
                    borderRadius: 6,
                  }}
                  onPress={() => handleViewPetDetails(item)}
                >
                  <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
                    View Details
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>

        {/* Pet Details Modal - SAME MODAL USED IN BOTH SCREENS */}
        <PetDetailsModal
          pet={selectedPet}
          visible={showPetDetails}
          onClose={handleClosePetDetails}
        />
      </SafeAreaView>
    );
  }

  // --- If Lost Pets screen ---
  if (currentScreen === "lostPets") {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <TouchableOpacity 
            onPress={() => setCurrentScreen("home")}
            style={{ marginBottom: 20 }}
          >
            <Text style={{ fontSize: 18, color: "#21B100", fontWeight: "bold" }}>← Back</Text>
          </TouchableOpacity>
          
          <Text style={styles.lostHeading}>All Lost Pets</Text>
          
          {lostPets.length > 0 ? (
            lostPets.map((pet) => (
              <View key={pet.id} style={[styles.lostPetCard, { marginBottom: 15 }]}>
                <ImageWithLoading
                  uri={pet.image_path as string}
                  style={styles.lostPetImage}
                />
                <View style={styles.lostPetInfo}>
                  <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 5 }}>
                    {pet.name}
                  </Text>
                  <Text style={{ color: "#666", marginBottom: 10 }}>
                    {pet.breed} • {pet.species}
                  </Text>
                  <View style={styles.lostPetRow}>
                    <Text style={styles.lostPetLabel}>Date lost:</Text>
                    <Text style={styles.lostPetValue}>{pet.dateLost || "Unknown"}</Text>
                  </View>
                  <View style={styles.lostPetRow}>
                    <Text style={styles.lostPetLabel}>Location:</Text>
                    <Text style={styles.lostPetValue}>{pet.location || "Unknown"}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.showMapButton, { marginTop: 10 }]}
                    onPress={() => {
                      handleShowMap(pet.id);
                    }}
                  >
                    <Text style={styles.showMapButtonText}>Show Map</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={{ color: "#555", textAlign: "center", marginTop: 20 }}>
              No lost pets found
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // --- Main screen ---
  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        
        {/* Header */}
        <View style={styles.findFriendHeader}>
          <Text style={styles.findFriendHeadline}>
            Let's find a <Text style={styles.highlightYellow}>Cute friend</Text>
          </Text>
        </View>

        

        {/* Registered Stats */}
        <View style={styles.registerStats}>
          <Image
            source={require("../../assets/dogncat.png")}
            style={{ width: "100%", height: 200, resizeMode: "cover", borderRadius: 10 }}
          />
          <Text style={styles.registeredCountText}>{pets.length}</Text>
          <Text style={styles.registeredCountLabel}>Registered Dogs and Cats</Text>
          <Text style={styles.registeredCountNote}>Register and get your pets vaccinated</Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonsRowOutside}>
  <TouchableOpacity 
    style={[styles.actionButton, { backgroundColor: "#21B100" }]}
    onPress={handleTakePhoto}
    disabled={identifying}
  >
    {identifying ? (
      <ActivityIndicator size="small" color="#fff" />
    ) : (
      <Text style={styles.actionButtonText}>Scan Now</Text>
    )}
  </TouchableOpacity>
  
  <TouchableOpacity 
    style={[styles.actionButton, { backgroundColor: "#FFC800" }]}
    onPress={handleUploadPhoto}
    disabled={identifying}
  >
    {identifying ? (
      <ActivityIndicator size="small" color="#fff" />
    ) : (
      <Text style={styles.actionButtonText}>Upload Photo</Text>
    )}
  </TouchableOpacity>
</View>
{photo && (
  <View style={{ alignItems: 'center', marginVertical: 10, paddingHorizontal: 20 }}>
    <Text style={{ color: '#21B100', fontWeight: 'bold', marginBottom: 5 }}>
      Current Photo:
    </Text>
    <Image 
      source={{ uri: photo.uri }} 
      style={{ width: 100, height: 100, borderRadius: 10 }} 
    />
    <TouchableOpacity 
      onPress={() => handleIdentifyPet()}
      style={{
        backgroundColor: '#21B100',
        padding: 10,
        borderRadius: 8,
        marginTop: 5,
      }}
    >
      <Text style={{ color: 'white', fontWeight: 'bold' }}>
        Identify This Photo
      </Text>
    </TouchableOpacity>
  </View>
)}

        {/* Adoption */}
        <Text style={styles.adoptionHeadline}>All Pets</Text>
        <View style={styles.adoptionExploreHeader}>
          <Text style={styles.adoptionExploreText}>Explore</Text>
          <TouchableOpacity onPress={() => setCurrentScreen("allPets")}>
            <Text style={styles.seeAllText}>See all</Text>
          </TouchableOpacity>
        </View>

        {/* All Pets FlatList */}
        <FlatList
          data={pets}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 10, paddingVertical: 20 }}
          renderItem={({ item }) => (
            <View
              style={{
                width: 160,
                marginRight: 15,
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 5,
                alignItems: "center",
              }}
            >
              <ImageWithLoading
                uri={item.image_path || ""}
                style={{ width: "100%", height: 120, borderRadius: 10 }}
              />
              <Text style={{ fontWeight: "bold", fontSize: 16, marginTop: 8, textAlign: "center" }}>
                {item.name}
              </Text>
              <Text style={{ color: "#555", textAlign: "center", fontSize: 14 }}>
                {item.species} • {item.breed}
              </Text>

              <TouchableOpacity
                style={{
                  marginTop: 10,
                  backgroundColor: "#21B100",
                  paddingVertical: 6,
                  borderRadius: 6,
                  width: "100%",
                }}
                onPress={() => handleViewPetDetails(item)}
              >
                <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
                  View
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />

        {/* Pet Details Modal - SAME MODAL USED IN BOTH SCREENS */}
        <PetDetailsModal
          pet={selectedPet}
          visible={showPetDetails}
          onClose={handleClosePetDetails}
        />

        {/* Lost Section */}
        <View style={styles.lostSection}>
          <Text style={styles.lostHeading}>Lost</Text>
          <View style={styles.adoptionExploreHeader}>
            <Text style={styles.adoptionExploreText}>Explore</Text>
            <TouchableOpacity onPress={() => setCurrentScreen("lostPets")}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          {lostPets.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 10 }}
              style={{ maxHeight: 200 }}
            >
              {lostPets.map((pet) => (
                <View key={pet.id} style={[styles.lostPetCard, { width: 300, marginRight: 15 }]}>
                  {/* Pet Image */}
                  <ImageWithLoading
                    uri={pet.image_path as string}
                    style={styles.lostPetImage}
                  />

                  {/* Pet Info */}
                  <View style={styles.lostPetInfo}>
                    <View>
                      <View style={styles.lostPetRow}>
                        <Text style={styles.lostPetLabel}>Date lost:</Text>
                        <Text style={styles.lostPetValue}>{pet.dateLost || "Unknown"}</Text>
                      </View>
                      <View style={styles.lostPetRow}>
                        <Text style={styles.lostPetLabel}>Location:</Text>
                        <Text style={styles.lostPetValue}>{pet.location || "Unknown"}</Text>
                      </View>
                    </View>

                    {/* Show Map Button */}
                    <TouchableOpacity
                      style={styles.showMapButton}
                      onPress={() => handleShowMap(pet.id)}
                    >
                      <Text style={styles.showMapButtonText}>Show Map</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ color: "#555", textAlign: "center", marginTop: 20 }}>No lost pets found</Text>
          )}

          {/* Quote Card */}
          <View style={styles.quoteCard}>
            <Text style={styles.quoteIcon}>🐾</Text>
            <Text style={styles.quoteText}>
              Find new Pet and help them reunite with their owner.{'\n'}Be happy and love your pet
            </Text>
            <Text style={styles.quoteAuthor}>-PawTag</Text>
          </View>
        </View>

        {/* Rabies in Man */}
        <View style={styles.rabiesSection}>
          <Text style={styles.rabiesHeading}>RABIES IN MAN</Text>
          <View style={styles.imageWrapper}>
            <Image source={{ uri: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&h=200&fit=crop" }} style={styles.rabiesImage} />
          </View>
          <View style={styles.infoWrapper}>
            <Text style={styles.paragraph}>A highly fatal disease caused by a virus from the saliva of an infected animal and is characterized by hydrophobia, muscle spasm and paralysis.</Text>
            <Text style={styles.paragraph}>The rabies virus is transmitted to man through bite by infected animal, usually the dog, or through contamination with virus-laden saliva on breaks in the skin and of the eyes, lips, and mouth.</Text>
          </View>
        </View>

        {/* Responsibilities */}
        <View style={styles.rabiesSection}>
          <Text style={styles.rabiesHeading}>RESPONSIBILITIES OF{"\n"}PET OWNERS</Text>
          <View style={styles.listWrapper}>
            <View style={styles.listItem}><Text style={styles.listNumber}>1.</Text><Text style={styles.listText}>Have your dog regularly vaccinated against rabies starting at 3 months of age and every year thereafter.</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>2.</Text><Text style={styles.listText}>Submit your dog for mandatory registration.</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>3.</Text><Text style={styles.listText}>Maintain control over your dog and do not allow it to roam the streets or any public places without a leash.</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>4.</Text><Text style={styles.listText}>Be a responsible owner by providing your dog with proper grooming, adequate food and clean shelter.</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>5.</Text><Text style={styles.listText}>Within 24 hours, report immediately any dog biting incident to the concerned officials and place such dog under observation by a government or private veterinarian.</Text></View>
          </View>
        </View>

        {/* Rabies in Animals */}
        <View style={styles.rabiesSection}>
          <Text style={styles.rabiesHeading}>RABIES IN ANIMALS</Text>
          <View style={styles.infoWrapper}>
            <Text style={styles.paragraph}>Rabies is dangerous disease of animals transmissible to humans through bites of infected animals</Text>
            <Text style={styles.paragraph}>Rabies is transmitted to other animals through contact with virus-laden saliva by biting or licking</Text>
          </View>
          <View style={styles.signsCard}>
            <Text style={styles.signsHeading}>SIGNS OF CANINE RABIES</Text>
            <Text style={styles.signsSubText}>There are 2 forms of rabies</Text>
            <View style={styles.arrowWrapper}><Text style={styles.arrow}>→</Text></View>
          </View>
        </View>

        {/* Management of Biting Dog */}
        <View style={styles.rabiesSection}>
          <Text style={styles.rabiesHeading}>MANAGEMENT OF BITTING DOG</Text>
          <View style={styles.listWrapper}>
            <View style={styles.listItem}><Text style={styles.listNumber}>1.</Text><Text style={styles.listText}>Restrain the dog with a leash or confine in a cage</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>2.</Text><Text style={styles.listText}>Observe the dog for 14 days for any signs of rabies or submit the dog to the licensed veterinarian for observation</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>3.</Text><Text style={styles.listText}>Do not kill the dog it is better to wait for the dog to die naturally</Text></View>
            <View style={styles.listItem}><Text style={styles.listNumber}>4.</Text><Text style={styles.listText}>If the dog dies within 14 days call a veterinarian for proper submission of sample</Text></View>
          </View>
          <Text style={styles.centerNote}>nearest Diagnostic Laboratory</Text>
          <Image source={{ uri: "https://firebasestorage.googleapis.com/v0/b/pawtag-6cf73.firebasestorage.app/o/Sipocot_Municipal_Hall.jpg?alt=media&token=1ac7e6ee-1db9-4932-95be-467fb82b6344" }} style={styles.facilityImage} />
          <View style={styles.contactCard}>
            <View style={styles.colorRow}>
              <View style={styles.greenCircle} />
              <View style={styles.orangeCircle} />
            </View>
            <Text style={styles.contactTitle}>CONTACT US</Text>
            <Text style={styles.contactText}>
              agricultureoffice.sipocot@yahoo.com{"\n"}
              Register at your local Veterinary Office{"\n"}
              Oma Nijaan Baustista{"\n"}
              09178954346
            </Text>
            <Text style={styles.contactHotline}>NATIONAL RABIES HOTLINE - 928-2343</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

export function AdoptScreen() {
  const [search, setSearch] = useState("");
  const [selectedPetType, setSelectedPetType] = useState<"dog" | "cat">("dog");
  const [activeTab, setActiveTab] = useState<"lost" | "adopt">("lost");
  const [currentScreen, setCurrentScreen] = useState<"adopt" | "map" | "details">("adopt");
  const [selectedPetLocation, setSelectedPetLocation] = useState<any>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetDetails, setSelectedPetDetails] = useState<Pet | null>(null);
  const [reservationModalPet, setReservationModalPet] = useState<Pet | null>(null); // <-- modal state
const [adopterName, setAdopterName] = useState("");
const [adopterContact, setAdopterContact] = useState("");
const [adopterAddress, setAdopterAddress] = useState("");
const [adopterEmail, setAdopterEmail] = useState("");

useEffect(() => {
  // Clear pets immediately when tab changes
  setPets([]);
  
  if (activeTab === "adopt") {
    // Fetch adoptable pets from 'pets' collection
    const petsRef = firestore().collection("pets");
    const unsubscribe = petsRef
      .where("registration_status", "==", "For Adoption")
      .onSnapshot(async (snapshot) => {
        console.log("📦 Adoption pets found:", snapshot.size);
        const allPets: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const pet = { id: doc.id, ...doc.data() } as Pet;
            return { ...pet, image_path: await resolveImage(pet.image_path) };
          })
        );
        console.log("✅ Setting adoption pets:", allPets.length);
        setPets(allPets);
      });
    return () => unsubscribe();
  } else {
    // Fetch lost pets from 'lost_and_found' collection
    const lostPetsRef = firestore().collection("lost_and_found");
    const unsubscribe = lostPetsRef
      .where("report_type", "==", "Lost")
      .where("status", "==", "Pending")
      .onSnapshot(async (snapshot) => {
        console.log("📍 Lost reports found:", snapshot.size);
        
        const lostPets: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const data = doc.data();
            console.log("📄 Processing report:", doc.id, data.report_type, data.status);
            
            // Fetch the actual pet details from the pet_id reference
            let petData: any = {};
            if (data.pet_id) {
              try {
                // Check if pet_id is already a reference or needs to be fetched
                let petDoc;
                if (typeof data.pet_id === 'string') {
                  // If it's a string path, fetch directly by ID
                  const petId = data.pet_id.split('/').pop(); // Get the last part (the ID)
                  petDoc = await firestore().collection('pets').doc(petId).get();
                } else if (data.pet_id.get) {
                  // If it's already a reference object, use .get()
                  petDoc = await data.pet_id.get();
                } else {
                  console.log("⚠️ Unknown pet_id format:", data.pet_id);
                }

                if (petDoc && petDoc.exists) {
                  petData = petDoc.data();
                  console.log("🐕 Pet data:", petData.name, petData.species);
                } else {
                  console.log("⚠️ Pet document not found");
                }
              } catch (error) {
                console.error("❌ Error fetching pet:", error);
              }
            }

            // Combine lost_and_found data with pet data
            const pet = {
              id: doc.id,
              name: petData.name || "Unknown",
              breed: petData.breed || "Unknown",
              species: petData.species || "dog",
              age: petData.age,
              gender: petData.gender,
              weight: petData.weight,
              location: data.location || "Unknown",
              coordinate: data.coordinate,
              dateLost: data.report_date 
                ? new Date(data.report_date.seconds * 1000).toLocaleDateString()
                : "Unknown",
              image_path: await resolveImage(petData.image_path || ""),
              registration_status: "Lost",
              report_type: data.report_type,
              status: data.status,
            } as Pet;

            return pet;
          })
        );
        
        console.log("✅ Final lost pets to display:", lostPets.length);
        setPets(lostPets);
      });
    return () => unsubscribe();
  }
}, [activeTab]);

  const handleShowMap = (petId: string) => {
    const pet = pets.find((p) => p.id === petId);
    if (pet?.coordinate) {
      setSelectedPetLocation({
        id: pet.id,
        name: pet.name,
        lastSeen: pet.location || "Unknown",
        dateLost: pet.dateLost || "Unknown",
        coordinate: pet.coordinate,
        imageUri: pet.image_path,
      });
      setCurrentScreen("map");
    } else {
      Alert.alert("Location not available", "This pet has no coordinates saved.");
    }
  };

  const handleBackFromMap = () => {
    setCurrentScreen("adopt");
    setSelectedPetLocation(null);
  };

  const markPetAsAdopted = async (petId: string) => {
    try {
      if (!petId) return;

      await firestore().collection("pets").doc(petId).update({
        adoption_status: "adopted",
      });

      setPets((prev) =>
        prev.map((pet) =>
          pet.id === petId ? { ...pet, adoption_status: "adopted" } : pet
        )
      );
      

      Alert.alert("Success", "Pet marked as adopted!");
    } catch (error) {
      console.error("❌ Error marking pet as adopted:", error);
      Alert.alert("Error", "Failed to mark pet as adopted.");
    }
  };

  const handleShowDetails = (petId: string) => {
    const pet = pets.find((p) => p.id === petId);
    if (pet) {
      setSelectedPetDetails(pet);
      setCurrentScreen("details");
    }
  };

  if (currentScreen === "map") {
    return <MapScreen petLocation={selectedPetLocation} onBack={handleBackFromMap} />;
  }

  if (currentScreen === "details" && selectedPetDetails) {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity
            onPress={() => { setCurrentScreen("adopt"); setSelectedPetDetails(null); }}
            style={[styles.showMapButton, { alignSelf: "flex-start", marginVertical: 10 }]}
          >
            <Text style={styles.showMapButtonText}>Back</Text>
          </TouchableOpacity>
          <View style={styles.petCard}>
            <ImageWithLoading uri={selectedPetDetails.image_path || ""} style={styles.petImage} />
            <View style={styles.petInfoContainer}>
              <Text style={styles.petName}>{selectedPetDetails.name}</Text>
              <Text style={styles.petBreed}>{selectedPetDetails.breed}</Text>
              {selectedPetDetails.age && <Text>Age: {selectedPetDetails.age}</Text>}
              {selectedPetDetails.gender && <Text>Gender: {selectedPetDetails.gender}</Text>}
              {selectedPetDetails.weight && <Text>Weight: {selectedPetDetails.weight}</Text>}
              {selectedPetDetails.location && <Text>Location: {selectedPetDetails.location}</Text>}
              {selectedPetDetails.dateLost && <Text>Date Lost: {selectedPetDetails.dateLost}</Text>}
            </View>
          </View>
          {activeTab === "lost" ? (
            <TouchableOpacity onPress={() => handleShowMap(selectedPetDetails.id)} style={styles.actionButton}>
              <Text style={styles.actionButtonText}>Show Map</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setReservationModalPet(selectedPetDetails)}
            >
              <Text style={styles.actionButtonText}>Adopt Now</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const filteredPets = pets.filter((pet) => {
    const matchesType = pet.species?.toLowerCase() === selectedPetType;
    const matchesSearch =
      search === "" ||
      pet.name?.toLowerCase().includes(search.toLowerCase()) ||
      pet.breed?.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.innerWrapper}>
          <Text style={styles.sectionTitle}>{activeTab === "lost" ? "Lost Pets" : "Pets for Adoption"}</Text>

          <View style={styles.searchContainer}>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search"
              placeholderTextColor="#999"
              style={styles.searchInput}
            />
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              onPress={() => setActiveTab("lost")}
              style={[styles.tabButton, activeTab === "lost" && styles.tabButtonActiveLost]}
            >
              <Text style={[styles.tabText, activeTab === "lost" && styles.tabTextActiveLost]}>Lost pets</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab("adopt")}
              style={[styles.tabButton, activeTab === "adopt" && styles.tabButtonActiveAdopt]}
            >
              <Text style={[styles.tabText, activeTab === "adopt" && styles.tabTextActiveAdopt]}>Adopt pets</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.typeToggleContainer}>
            <TouchableOpacity
              onPress={() => setSelectedPetType("dog")}
              style={[styles.typeToggleButton, selectedPetType === "dog" ? styles.typeToggleActive : styles.typeToggleInactive]}
            >
              <Text style={styles.typeToggleEmoji}>🐶</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedPetType("cat")}
              style={[styles.typeToggleButton, selectedPetType === "cat" ? styles.typeToggleActive : styles.typeToggleInactive]}
            >
              <Text style={styles.typeToggleEmoji}>🐱</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.availableText}>
            {activeTab === "lost" ? "Lost" : "Available"} {selectedPetType}s <Text style={styles.countText}>{filteredPets.length}</Text>
          </Text>

          {filteredPets.map((pet) => {
  const status = pet.adoption_status?.toLowerCase() || "for adoption"; // normalize

  let badgeText = "Available";
  let badgeColor = "#2ecc71";

  if (status === "reserved") {
    badgeText = "Reserved";
    badgeColor = "#e74c3c";
  } else if (status === "adopted") {
    badgeText = "Adopted";
    badgeColor = "#1565c0";
  }

  // Decide button text dynamically
  const buttonText =
    status === "reserved" ? "View Reservation" :
    status === "adopted" ? "Adopted" :
    "Adopt Now";

  return (
    <View key={pet.id} style={styles.petCard}>
      <View style={{ position: "relative" }}>
        <ImageWithLoading uri={pet.image_path || ""} style={styles.petImage} />
        <View style={[styles.reservedBadge, { backgroundColor: badgeColor }]}>
          <Text style={styles.reservedBadgeText}>{badgeText}</Text>
        </View>
      </View>

      <View style={styles.petInfoContainer}>
        <Text style={styles.petName}>{pet.name}</Text>
        <Text style={styles.petBreed}>{pet.breed}</Text>

        {activeTab === "adopt" && (
          <TouchableOpacity
            style={[styles.actionButton, (status === "reserved" || status === "adopted") ? styles.viewReservationButton : {}]}
            onPress={() => status !== "adopted" && setReservationModalPet(pet)}
          >
            <Text style={styles.actionButtonText}>{buttonText}</Text>
          </TouchableOpacity>
        )}

        {activeTab === "lost" && (
          <TouchableOpacity style={styles.actionButton} onPress={() => handleShowMap(pet.id)}>
            <Text style={styles.actionButtonText}>Show Map</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
})}


{/* Reservation Modal (for available pets) */}
<Modal
  visible={!!reservationModalPet}
  transparent
  animationType="slide"
  onRequestClose={() => setReservationModalPet(null)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>
        {reservationModalPet?.adoption_status === "reserved"
          ? `Reservation Info: ${reservationModalPet?.name}`
          : `Reserve ${reservationModalPet?.name}`}
      </Text>

      {/* Pet Info */}
      <Text style={styles.sectionTitle}>Pet Information</Text>
      <Text>Name: {reservationModalPet?.name}</Text>
      <Text>Species: {reservationModalPet?.species || "Unknown"}</Text>
      <Text>Breed: {reservationModalPet?.breed || "Unknown"}</Text>

      {reservationModalPet?.adoption_status === "reserved" ? (
        <>
          {/* Reserved pet: show adopter info */}
          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Adopter Information</Text>
          <Text>Name: {reservationModalPet?.adopter_name || "Not provided"}</Text>
          <Text>Contact: {reservationModalPet?.adopter_contact || "Not provided"}</Text>
          <Text>Address: {reservationModalPet?.adopter_address || "Not provided"}</Text>
          {reservationModalPet?.adopter_email && <Text>Email: {reservationModalPet.adopter_email}</Text>}
          <Text>
            Reserved on:{" "}
            {reservationModalPet?.reserved_at
              ? new Date(reservationModalPet.reserved_at.seconds * 1000).toLocaleDateString()
              : "Not reserved yet"}
          </Text>

          <TouchableOpacity
            style={[styles.actionButton, { marginTop: 15 }]}
            onPress={() => setReservationModalPet(null)}
          >
            <Text style={styles.actionButtonText}>Close</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Available pet: show reservation form */}
          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Your Information</Text>
          <TextInput
            placeholder="Your Name *"
            value={adopterName}
            onChangeText={setAdopterName}
            style={styles.inputField}
          />
          <TextInput
            placeholder="Contact Number *"
            value={adopterContact}
            onChangeText={setAdopterContact}
            style={styles.inputField}
            keyboardType="phone-pad"
          />
          <TextInput
            placeholder="Address *"
            value={adopterAddress}
            onChangeText={setAdopterAddress}
            style={styles.inputField}
          />
          <TextInput
            placeholder="Email Address"
            value={adopterEmail}
            onChangeText={setAdopterEmail}
            style={styles.inputField}
            keyboardType="email-address"
          />

          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 15 }}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#e74c3c", flex: 1, marginRight: 5 }]}
              onPress={() => setReservationModalPet(null)}
            >
              <Text style={styles.actionButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#f39c12", flex: 1, marginLeft: 5 }]}
              onPress={async () => {
                if (!adopterName || !adopterContact || !adopterAddress) {
                  Alert.alert("Error", "Please fill in all required fields.");
                  return;
                }

                try {
                  await firestore().collection("pets").doc(reservationModalPet?.id).update({
                    adoption_status: "reserved",
                    reserved_at: new Date(),
                    adopter_name: adopterName,
                    adopter_contact: adopterContact,
                    adopter_address: adopterAddress,
                    adopter_email: adopterEmail || null,
                  });

                  Alert.alert("Success", `${reservationModalPet?.name} has been reserved!`);
                  setReservationModalPet(null);

                  // Clear form
                  setAdopterName("");
                  setAdopterContact("");
                  setAdopterAddress("");
                  setAdopterEmail("");
                } catch (error) {
                  console.error("❌ Error reserving pet:", error);
                  Alert.alert("Error", "Failed to reserve this pet.");
                }
              }}
            >
              <Text style={styles.actionButtonText}>Reserve</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  </View>
</Modal>


{/* View Reservation Modal (for reserved pets) */}
<Modal
  visible={!!reservationModalPet && reservationModalPet.adoption_status === "reserved"}
  transparent
  animationType="slide"
  onRequestClose={() => setReservationModalPet(null)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Reservation Info: {reservationModalPet?.name}</Text>

      <Text style={styles.sectionTitle}>Pet Information</Text>
      <Text>Name: {reservationModalPet?.name}</Text>
      <Text>Species: {reservationModalPet?.species || "Unknown"}</Text>
      <Text>Breed: {reservationModalPet?.breed || "Unknown"}</Text>

      <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Adopter Information</Text>
      <Text>Name: {reservationModalPet?.adopter_name || "Not provided"}</Text>
      <Text>Contact: {reservationModalPet?.adopter_contact || "Not provided"}</Text>
      <Text>Address: {reservationModalPet?.adopter_address || "Not provided"}</Text>
      {reservationModalPet?.adopter_email && <Text>Email: {reservationModalPet.adopter_email}</Text>}
      <Text>
        Reserved on:{" "}
        {reservationModalPet?.reserved_at
          ? new Date(reservationModalPet.reserved_at.seconds * 1000).toLocaleDateString()
          : "Not reserved yet"}
      </Text>

      <TouchableOpacity
        style={[styles.actionButton, { marginTop: 15 }]}
        onPress={() => setReservationModalPet(null)}
      >
        <Text style={styles.actionButtonText}>Close</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>


        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


function ProfileScreen() {
  const navigation = useNavigation();
  const user = auth.currentUser;

  const [activeTab, setActiveTab] = useState<"myPets" | "addPet" | "editProfile">("myPets");
  const [ownedPets, setOwnedPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);

  // User/Owner Profile States
  const [ownerProfile, setOwnerProfile] = useState({
    ownerId: "", // This will store the owner document ID from 'owners' collection
    first_name: "",
    last_name: "",
    email: user?.email || "",
    contact_number: "",
    address: "",
    profile_pic_path: ""
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);

  // Add Pet Form States
  const [petName, setPetName] = useState("");
  const [species, setSpecies] = useState("dog");
  const [breed, setBreed] = useState("");
  const [sex, setSex] = useState("male");
  const [birthdate, setBirthdate] = useState("");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");

  // Owner Information States - Will be auto-filled with owner profile
  const [ownerFirstName, setOwnerFirstName] = useState("");
  const [ownerLastName, setOwnerLastName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerAddress, setOwnerAddress] = useState("");

  // Image States
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [noseImages, setNoseImages] = useState<(string | null)[]>(Array(5).fill(null));
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  if (!user) {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <Text style={{ textAlign: "center", marginTop: 50 }}>No user logged in</Text>
      </SafeAreaView>
    );
  }

  // Fetch owner profile data from 'owners' collection
  useEffect(() => {
    const fetchOwnerProfile = async () => {
      try {
        // First check if user exists in 'owners' collection by email
        const ownersSnapshot = await firestore()
          .collection("owners")
          .where("email", "==", user.email)
          .get();

        if (!ownersSnapshot.empty) {
          // User exists in owners collection
          const ownerDoc = ownersSnapshot.docs[0];
          const data = ownerDoc.data();
          
          if (data) {
            setOwnerProfile({
              ownerId: ownerDoc.id,
              first_name: data.first_name || "",
              last_name: data.last_name || "",
              email: data.email || user.email || "",
              contact_number: data.contact_number || "",
              address: data.address || "",
              profile_pic_path: data.profile_pic_path || ""
            });
            
            // Set profile image if exists
            if (data.profile_pic_path) {
              setProfileImage(data.profile_pic_path);
            }
            
            console.log("✅ Loaded from owners collection:", ownerDoc.id);
          }
        } else {
          // User doesn't exist in owners collection, create new one
          console.log("🆕 Creating new owner record...");
          const newOwnerRef = await firestore().collection("owners").add({
            first_name: "",
            last_name: "",
            email: user.email || "",
            contact_number: "",
            address: "",
            profile_pic_path: "",
            created_at: firestore.FieldValue.serverTimestamp(),
            updated_at: firestore.FieldValue.serverTimestamp(),
          });
          
          setOwnerProfile({
            ownerId: newOwnerRef.id,
            first_name: "",
            last_name: "",
            email: user.email || "",
            contact_number: "",
            address: "",
            profile_pic_path: ""
          });
          
          console.log("✅ Created new owner record:", newOwnerRef.id);
        }
      } catch (error) {
        console.error("❌ Error fetching owner profile:", error);
      }
    };

    fetchOwnerProfile();
  }, [user]);

  // Auto-fill owner information when switching to addPet tab
  useEffect(() => {
    if (activeTab === "addPet") {
      // Auto-fill owner information from owner profile
      autoFillOwnerInfo();
    }
  }, [activeTab, ownerProfile]);

  // Function to auto-fill owner information from owner profile
  const autoFillOwnerInfo = () => {
    if (ownerProfile.first_name) {
      setOwnerFirstName(ownerProfile.first_name);
    }
    
    if (ownerProfile.last_name) {
      setOwnerLastName(ownerProfile.last_name);
    }
    
    if (ownerProfile.email) {
      setOwnerEmail(ownerProfile.email);
    }
    
    if (ownerProfile.contact_number) {
      setOwnerPhone(ownerProfile.contact_number);
    }
    
    if (ownerProfile.address) {
      setOwnerAddress(ownerProfile.address);
    }
  };

  // Button to auto-fill owner info manually
  const handleAutoFillOwnerInfo = () => {
    Alert.alert(
      "Auto-fill Owner Information",
      "Do you want to fill the owner information with your profile details?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Auto-fill", 
          onPress: () => {
            autoFillOwnerInfo();
            Alert.alert("Success", "Owner information filled with your profile details!");
          }
        }
      ]
    );
  };

  // Fetch owned pets (existing)
  useEffect(() => {
    const unsubscribe = firestore()
      .collection("pets")
      .where("ownerId", "==", user.uid)
      .onSnapshot(async (snapshot) => {
        const parsed: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              ...data,
              image_path: await resolveImage(data.image_path),
            } as Pet;
          })
        );
        setOwnedPets(parsed);
      }, (error) => console.error("❌ Error fetching owned pets:", error));

    return () => unsubscribe();
  }, [user]);

  // Upload image to Firebase Storage
  const uploadImageToStorage = async (localUri: string, storagePath: string): Promise<string> => {
    try {
      console.log('🚀 Starting upload...');
      console.log('📁 Local URI:', localUri);
      console.log('📍 Storage Path:', storagePath);
      
      if (!storageInstance) {
        throw new Error('Storage instance not available');
      }
      
      let formattedUri = localUri;
      if (!formattedUri.startsWith('file://') && !formattedUri.startsWith('content://')) {
        formattedUri = 'file://' + formattedUri;
      }
      console.log('📱 Formatted URI:', formattedUri);
      
      const reference = storageInstance.ref(storagePath);
      console.log('✅ Storage reference created');
      
      console.log('⏳ Starting upload...');
      const task = reference.putFile(formattedUri);
      
      await task;
      console.log('✅ Upload task completed');
      
      const downloadURL = await reference.getDownloadURL();
      console.log('🔗 Download URL received:', downloadURL.substring(0, 50) + '...');
      
      return downloadURL;
    } catch (error: any) {
      console.error('❌ Upload error details:');
      console.error('Error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      if (error.code === 'storage/unauthorized') {
        throw new Error('You do not have permission to upload to this location');
      } else if (error.code === 'storage/canceled') {
        throw new Error('Upload was canceled');
      } else if (error.code === 'storage/unknown') {
        throw new Error('Unknown storage error occurred');
      }
      
      throw error;
    }
  };

  // Pick profile image from gallery
  const pickProfileImage = async () => {
    try {
      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 800,
        maxHeight: 800,
      });

      if (result.didCancel) {
        console.log('User cancelled image picker');
      } else if (result.errorCode) {
        console.log('ImagePicker Error: ', result.errorMessage);
        Alert.alert('Error', 'Failed to pick image');
      } else if (result.assets && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        if (imageUri) {
          setProfileImage(imageUri);
          
          // Auto-upload when image is selected
          await uploadProfileImage(imageUri);
        }
      }
    } catch (error) {
      console.error('Error picking profile image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Take profile photo with camera
  const takeProfilePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera access is required.');
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        cameraType: 'front',
        quality: 0.8,
        saveToPhotos: true,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel) {
          console.log('User cancelled camera');
          return;
        }
        if (response.errorCode) {
          console.log('Camera Error: ', response.errorMessage);
          Alert.alert('Error', 'Camera error');
          return;
        }
        if (response.assets && response.assets[0]) {
          const imageUri = response.assets[0].uri;
          if (imageUri) {
            setProfileImage(imageUri);
            
            // Auto-upload when photo is taken
            uploadProfileImage(imageUri);
          }
        }
      }
    );
  };

  // Request camera permission
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'We need access to your camera to take profile photos.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  // Upload profile image to Firebase Storage and update owner record
  const uploadProfileImage = async (imageUri: string) => {
    if (!user || !ownerProfile.ownerId) return;
    
    setUploadingProfileImage(true);
    try {
      // Delete previous profile image if exists
      if (ownerProfile.profile_pic_path) {
        try {
          const oldImagePath = ownerProfile.profile_pic_path.split('/o/')[1]?.split('?')[0];
          if (oldImagePath) {
            const oldRef = storageInstance.ref(oldImagePath);
            await oldRef.delete();
            console.log('🗑️ Old profile image deleted');
          }
        } catch (error) {
          console.log('ℹ️ No previous image to delete or error deleting:', error);
        }
      }

      // Upload new image
      const timestamp = Date.now();
      const filename = `profile_${timestamp}.jpg`;
      const storagePath = `ownerProfile/${ownerProfile.ownerId}/${filename}`;
      
      const downloadURL = await uploadImageToStorage(imageUri, storagePath);
      
      // Update owner profile with new image URL
      await firestore().collection("owners").doc(ownerProfile.ownerId).update({
        profile_pic_path: downloadURL,
        updated_at: firestore.FieldValue.serverTimestamp(),
      });
      
      // Update local state
      setOwnerProfile(prev => ({
        ...prev,
        profile_pic_path: downloadURL
      }));
      
      Alert.alert('Success', 'Profile picture updated successfully!');
      
    } catch (error) {
      console.error('Error uploading profile image:', error);
      Alert.alert('Error', 'Failed to upload profile image. Please try again.');
    } finally {
      setUploadingProfileImage(false);
    }
  };

  // Update owner profile details
  const updateOwnerProfile = async () => {
    if (!user || !ownerProfile.ownerId) return;
    
    try {
      await firestore().collection("owners").doc(ownerProfile.ownerId).update({
        first_name: ownerProfile.first_name,
        last_name: ownerProfile.last_name,
        email: ownerProfile.email,
        contact_number: ownerProfile.contact_number,
        address: ownerProfile.address,
        updated_at: firestore.FieldValue.serverTimestamp(),
      });
      
      Alert.alert('Success', 'Profile updated successfully!');
      setEditingProfile(false);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  // Show image picker options
  const showImagePickerOptions = () => {
    Alert.alert(
      "Change Profile Picture",
      "Choose an option",
      [
        { text: "Take Photo", onPress: takeProfilePhoto },
        { text: "Choose from Gallery", onPress: pickProfileImage },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  // Age Calculation Function
  const calculateAge = (birthdate: string): string => {
    if (!birthdate) return "";
    const birthDate = new Date(birthdate);
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years > 0) return `${years} year${years > 1 ? 's' : ''}`;
    return `${months} month${months > 1 ? 's' : ''}`;
  };

  // Image Picker Functions
  const pickMainImage = async () => {
    try {
      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      });

      if (result.didCancel) {
        console.log('User cancelled image picker');
      } else if (result.errorCode) {
        console.log('ImagePicker Error: ', result.errorMessage);
        Alert.alert('Error', 'Failed to pick image');
      } else if (result.assets && result.assets[0]) {
        setMainImage(result.assets[0].uri || null);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const pickNoseImage = async (index: number) => {
    try {
      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 800,
        maxHeight: 800,
      });

      if (result.didCancel) {
        console.log('User cancelled image picker');
      } else if (result.errorCode) {
        console.log('ImagePicker Error: ', result.errorMessage);
        Alert.alert('Error', 'Failed to pick image');
      } else if (result.assets && result.assets[0]) {
        const newNoseImages = [...noseImages];
        newNoseImages[index] = result.assets[0].uri || null;
        setNoseImages(newNoseImages);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Handle Add Pet Submission
  const handleAddPet = async () => {
    if (!petName.trim() || !breed.trim() || !color.trim() || !mainImage) {
      Alert.alert("Error", "Please fill all required fields and upload a main photo");
      return;
    }

    // Check if at least 3 nose images are uploaded
    const uploadedNoseImages = noseImages.filter(img => img !== null).length;
    if (uploadedNoseImages < 3) {
      Alert.alert("Warning", "Please upload at least 3 nose print photos for better recognition");
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Determine registration status based on owner info
      const hasOwnerInfo = ownerFirstName || ownerLastName || ownerEmail || ownerPhone || ownerAddress;
      const registrationStatus = hasOwnerInfo ? "In Owner" : "For Adoption";

      // Prepare pet data (without images first)
      const age = birthdate ? calculateAge(birthdate) : "";

      const petData: any = {
        ownerId: user.uid,
        name: petName,
        species,
        breed,
        sex,
        birthdate,
        age,
        color,
        description,
        registration_status: registrationStatus,
        adoption_status: hasOwnerInfo ? "owned" : "available",
        createdAt: firestore.FieldValue.serverTimestamp(),
        hasNosePrintDataset: uploadedNoseImages >= 3,
        nosePrintPhotosCount: uploadedNoseImages,
        is_verified: false,
        verificationStatus: "pending",
      };

      // Use existing owner ID from ownerProfile if available
      let ownerId = ownerProfile.ownerId;

      // Step 1: If owner information is provided, update/create owner in owners collection
      if (hasOwnerInfo) {
        setUploadProgress(5);
        
        if (ownerId) {
          // Update existing owner
          await firestore().collection("owners").doc(ownerId).update({
            first_name: ownerFirstName,
            last_name: ownerLastName,
            email: ownerEmail,
            contact_number: ownerPhone,
            address: ownerAddress,
            updated_at: firestore.FieldValue.serverTimestamp(),
          });
        } else {
          // Create new owner document
          const ownerDocRef = await firestore().collection("owners").add({
            first_name: ownerFirstName,
            last_name: ownerLastName,
            email: ownerEmail,
            contact_number: ownerPhone,
            address: ownerAddress,
            created_at: firestore.FieldValue.serverTimestamp(),
            updated_at: firestore.FieldValue.serverTimestamp(),
          });
          ownerId = ownerDocRef.id;
          
          // Update local owner profile
          setOwnerProfile(prev => ({
            ...prev,
            ownerId: ownerId,
            first_name: ownerFirstName,
            last_name: ownerLastName,
            email: ownerEmail,
            contact_number: ownerPhone,
            address: ownerAddress,
          }));
        }
        
        // Add owner reference to pet data
        petData.owner_id = ownerId;
        
        // Also add owner_info object
        petData.owner_info = {
          owner_id: ownerId,
          first_name: ownerFirstName,
          last_name: ownerLastName,
          email: ownerEmail,
          phone: ownerPhone,
          address: ownerAddress
        };
        
        setUploadProgress(10);
      }

      // Step 2: Create pet document
      setUploadProgress(15);
      const petRef = await firestore().collection("pets").add(petData);
      const petId = petRef.id;

      // Step 3: Upload main image
      setUploadProgress(25);
      let mainImageUrl = "";
      if (mainImage) {
        try {
          const timestamp = Date.now();
          mainImageUrl = await uploadImageToStorage(
            mainImage, 
            `pets/${user.uid}/${petId}/profile_${timestamp}.jpg`
          );
          console.log("Main image uploaded:", mainImageUrl);
        } catch (error) {
          console.error("Error uploading main image:", error);
          Alert.alert("Warning", "Failed to upload main image, but pet was added.");
        }
      }

      // Step 4: Upload nose images
      setUploadProgress(35);
      const nosePhotoUrls: any[] = [];
      const validNoseImages = noseImages.filter(img => img !== null);

      console.log(`📸 Found ${validNoseImages.length} nose images to upload`);

      // Helper function to get nose photo label
      const getNosePhotoLabel = (index: number): string => {
        switch(index) {
          case 1: return "Front View";
          case 2: return "Left Side";
          case 3: return "Right Side";
          case 4: return "Top View";
          case 5: return "Close Up";
          default: return `Nose Photo ${index}`;
        }
      };

      if (validNoseImages.length > 0) {
        // Upload each nose image
        for (let i = 0; i < validNoseImages.length; i++) {
          const noseImage = validNoseImages[i];
          if (noseImage) {
            try {
              console.log(`📤 Uploading nose image ${i + 1}...`);
              
              const timestamp = Date.now();
              const index = i + 1;
              const filename = `nose_${index}.jpg`;
              const storagePath = `noseprints/${petId}/${filename}`;
              
              console.log(`📁 Saving to: ${storagePath}`);
              
              // Upload the image
              const noseUrl = await uploadImageToStorage(noseImage, storagePath);
              
              if (noseUrl) {
                console.log(`✅ Nose image ${i + 1} uploaded successfully!`);
                
                // Save like web version does - with index, label, and url
                nosePhotoUrls.push({
                  index: index,
                  label: getNosePhotoLabel(index),
                  url: noseUrl,
                  filename: filename,
                  storagePath: storagePath
                });
              } else {
                console.warn(`⚠️ Nose image ${i + 1} returned no URL`);
              }
              
              // Update progress
              const progress = 35 + ((i + 1) / validNoseImages.length * 50);
              setUploadProgress(Math.round(progress));
              
            } catch (error) {
              console.error(`❌ Failed to upload nose image ${i + 1}:`, error);
            }
          }
        }
      }

      console.log(`📊 Nose uploads complete. URLs:`, nosePhotoUrls.length);

      // Step 5: Update pet with image URLs
      setUploadProgress(90);

      // Prepare update data
      const updateData: any = {
        updatedAt: firestore.FieldValue.serverTimestamp(),
        updated_at: firestore.FieldValue.serverTimestamp(),
      };

      // Add main image URL
      if (mainImageUrl) {
        updateData.image_path = mainImageUrl;
      }

      // Save nose images properly - create an array in the database
      if (nosePhotoUrls.length > 0) {
        // Save as an array of objects like web version
        updateData.nosePrintPhotos = nosePhotoUrls;
        updateData.nosePrintFolder = `noseprints/${petId}/`;
        updateData.hasNosePrintDataset = true;
        updateData.nosePrintPhotosCount = nosePhotoUrls.length;
        
        // Also save individual URLs for easier access (optional)
        nosePhotoUrls.forEach((item, index) => {
          updateData[`nosePrintPhoto_${item.index}`] = item.url;
        });
      }

      console.log('🔄 Updating pet document with:', updateData);

      // Update the pet document
      await petRef.update(updateData);
      setUploadProgress(100);

      // Prepare success message
      let successMessage = `Pet "${petName}" added successfully!\nStatus: ${registrationStatus}`;
      
      if (hasOwnerInfo && ownerId) {
        successMessage += `\nOwner ID: ${ownerId}\nOwner details saved to owners database`;
      }
      
      if (nosePhotoUrls.length >= 3) {
        successMessage += `\n${nosePhotoUrls.length} nose print photos uploaded`;
      }

      Alert.alert(
        "Success!",
        successMessage,
        [
          {
            text: "OK",
            onPress: () => {
              // Reset form
              setPetName("");
              setSpecies("dog");
              setBreed("");
              setSex("male");
              setBirthdate("");
              setColor("");
              setDescription("");
              // Don't reset owner info - keep it for next pet
              setMainImage(null);
              setNoseImages(Array(5).fill(null));
              setActiveTab("myPets");
            }
          }
        ]
      );

    } catch (error) {
      console.error("Error adding pet:", error);
      Alert.alert("Error", "Failed to add pet. Please try again.");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    Alert.alert(
      "Confirm Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", onPress: () => navigation.dispatch(StackActions.replace("SignIn")), style: "destructive" },
      ]
    );
  };

  // Edit Profile Tab
  const renderEditProfileTab = () => (
    <ScrollView contentContainerStyle={styles.addPetContainer}>
      <View style={styles.formCard}>
        <Text style={styles.cardHeader}>Edit Profile</Text>
        
        {/* Profile Image Upload */}
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Profile Picture</Text>
          
          <View style={{ alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity 
              onPress={showImagePickerOptions}
              disabled={uploadingProfileImage}
            >
              <View style={{ position: 'relative', width: 120, height: 120, borderRadius: 60, marginBottom: 15 }}>
                {profileImage ? (
                  <Image
                    source={{ uri: profileImage }}
                    style={{ width: 120, height: 120, borderRadius: 60 }}
                  />
                ) : (
                  <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: '#21B100', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontSize: 48, fontWeight: 'bold', color: '#fff' }}>
                      {ownerProfile.first_name?.charAt(0) || ownerProfile.last_name?.charAt(0) || user.email?.charAt(0) || '?'}
                    </Text>
                  </View>
                )}
                
                {uploadingProfileImage && (
                  <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 60, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#fff" />
                  </View>
                )}
                
                <View style={{ position: 'absolute', bottom: 5, right: 5, backgroundColor: '#21B100', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' }}>
                  <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>✎</Text>
                </View>
              </View>
            </TouchableOpacity>
            
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 20 }}>
              <TouchableOpacity
                style={{ backgroundColor: '#21B100', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 }}
                onPress={takeProfilePhoto}
                disabled={uploadingProfileImage}
              >
                <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={{ backgroundColor: '#FFC800', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 }}
                onPress={pickProfileImage}
                disabled={uploadingProfileImage}
              >
                <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Choose Photo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* First Name */}
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>First Name</Text>
          <TextInput
            style={styles.formInput}
            value={ownerProfile.first_name}
            onChangeText={(text) => setOwnerProfile(prev => ({ ...prev, first_name: text }))}
            placeholder="Enter your first name"
          />
        </View>

        {/* Last Name */}
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Last Name</Text>
          <TextInput
            style={styles.formInput}
            value={ownerProfile.last_name}
            onChangeText={(text) => setOwnerProfile(prev => ({ ...prev, last_name: text }))}
            placeholder="Enter your last name"
          />
        </View>

        {/* Email */}
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Email</Text>
          <TextInput
            style={styles.formInput}
            value={ownerProfile.email}
            onChangeText={(text) => setOwnerProfile(prev => ({ ...prev, email: text }))}
            placeholder="Enter your email"
            keyboardType="email-address"
            editable={false} // Email can't be changed for now
          />
        </View>

        {/* Phone Number */}
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Phone Number</Text>
          <TextInput
            style={styles.formInput}
            value={ownerProfile.contact_number}
            onChangeText={(text) => setOwnerProfile(prev => ({ ...prev, contact_number: text }))}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
          />
        </View>

        {/* Address */}
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Address</Text>
          <TextInput
            style={[styles.formInput, styles.textArea]}
            value={ownerProfile.address}
            onChangeText={(text) => setOwnerProfile(prev => ({ ...prev, address: text }))}
            placeholder="Enter your complete address"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.submitButton}
          onPress={updateOwnerProfile}
          disabled={uploadingProfileImage}
        >
          <Text style={styles.submitButtonText}>
            {uploadingProfileImage ? 'Uploading...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderMyPetsTab = () => (
    <View>
      <Text style={styles.tabHeaderText}>My Pets ({ownedPets.length})</Text>
      {ownedPets.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No pets registered yet</Text>
          <Text style={styles.emptyStateSubText}>Add your first pet to get started!</Text>
        </View>
      ) : (
        <View style={{ paddingBottom: 20 }}>
          {ownedPets.map((item) => (
            <View key={item.id} style={styles.petCard}>
              <ImageWithLoading
                uri={item.image_path || ""}
                style={styles.petCardImage}
              />
              <View style={styles.petCardInfo}>
                <Text style={styles.petName}>{item.name}</Text>
                <Text style={styles.petBreed}>{item.breed} • {item.species}</Text>
                <Text style={styles.petDetail}>
                  <Text style={styles.petDetailLabel}>Status: </Text>
                  <Text style={[
                    styles.petStatus,
                    { color: item.registration_status === "approved" ? "#21B100" : "#FFA500" }
                  ]}>
                    {item.registration_status || "Pending"}
                  </Text>
                </Text>
                {item.age && (
                  <Text style={styles.petDetail}>
                    <Text style={styles.petDetailLabel}>Age: </Text>
                    {item.age}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderAddPetTab = () => (
    <ScrollView contentContainerStyle={styles.addPetContainer}>
      {/* Upload Instructions */}
      <View style={styles.uploadInstructions}>
        <Text style={styles.instructionsTitle}>Photo Requirements for Nose Print Recognition</Text>
        <Text style={styles.instructionsText}>
          Please upload 5 clear photos of your pet's nose from different angles.
          These will be used to train our nose print recognition system.
        </Text>
        <Text style={styles.instructionsBullets}>
          • Clear, well-lit photos{"\n"}
          • Focus on the nose area{"\n"}
          • Different angles{"\n"}
          • No blurry images
        </Text>
      </View>

      {/* Owner Information Card */}
      <View style={styles.formCard}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeader}>Owner Information</Text>
          <TouchableOpacity
            style={styles.autoFillButton}
            onPress={handleAutoFillOwnerInfo}
          >
            <Text style={styles.autoFillButtonText}>Auto-fill from Profile</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.ownerInfoSection}>
          <Text style={styles.sectionSubtitle}>About Owner Registration</Text>
          <Text style={styles.sectionText}>
            Your profile information has been auto-filled below. You can edit it if needed.
            {"\n\n"}
            If you provide owner information, your pet will be registered as "In Owner" status.
            Owner details will be saved to the owners database. If you leave this section blank,
            the pet will be marked as "For Adoption".
          </Text>
          
          {/* Show which fields are auto-filled */}
          {(ownerFirstName || ownerLastName || ownerEmail || ownerPhone || ownerAddress) && (
            <View style={styles.autoFillInfo}>
              <Text style={styles.autoFillInfoText}>
                📝 <Text style={styles.autoFillInfoHighlight}>Auto-filled from your profile</Text>
              </Text>
            </View>
          )}
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>First Name</Text>
            <View style={styles.inputWithIndicator}>
              <TextInput
                style={styles.formInput}
                value={ownerFirstName}
                onChangeText={setOwnerFirstName}
                placeholder="Enter owner's first name"
              />
              {ownerFirstName === ownerProfile.first_name && ownerFirstName && (
                <Text style={styles.autoFillIndicator}>✓ Auto-filled</Text>
              )}
            </View>
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Last Name</Text>
            <View style={styles.inputWithIndicator}>
              <TextInput
                style={styles.formInput}
                value={ownerLastName}
                onChangeText={setOwnerLastName}
                placeholder="Enter owner's last name"
              />
              {ownerLastName === ownerProfile.last_name && ownerLastName && (
                <Text style={styles.autoFillIndicator}>✓ Auto-filled</Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Owner Email</Text>
            <View style={styles.inputWithIndicator}>
              <TextInput
                style={styles.formInput}
                value={ownerEmail}
                onChangeText={setOwnerEmail}
                placeholder="Enter owner's email"
                keyboardType="email-address"
              />
              {ownerEmail === ownerProfile.email && ownerEmail && (
                <Text style={styles.autoFillIndicator}>✓ Auto-filled</Text>
              )}
            </View>
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Owner Phone</Text>
            <View style={styles.inputWithIndicator}>
              <TextInput
                style={styles.formInput}
                value={ownerPhone}
                onChangeText={setOwnerPhone}
                placeholder="Enter owner's phone number"
                keyboardType="phone-pad"
              />
              {ownerPhone === ownerProfile.contact_number && ownerPhone && (
                <Text style={styles.autoFillIndicator}>✓ Auto-filled</Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Owner Address</Text>
          <View style={styles.inputWithIndicator}>
            <TextInput
              style={styles.formInput}
              value={ownerAddress}
              onChangeText={setOwnerAddress}
              placeholder="Enter owner's complete address"
              multiline
              numberOfLines={2}
            />
            {ownerAddress === ownerProfile.address && ownerAddress && (
              <Text style={styles.autoFillIndicator}>✓ Auto-filled</Text>
            )}
          </View>
        </View>
        
        {/* Clear All Button */}
        <TouchableOpacity
          style={styles.clearAllButton}
          onPress={() => {
            setOwnerFirstName("");
            setOwnerLastName("");
            setOwnerEmail("");
            setOwnerPhone("");
            setOwnerAddress("");
          }}
        >
          <Text style={styles.clearAllButtonText}>Clear All Fields</Text>
        </TouchableOpacity>
      </View>

      {/* Basic Pet Information Card */}
      <View style={styles.formCard}>
        <Text style={styles.cardHeader}>Basic Information</Text>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, styles.required]}>Pet Name</Text>
            <TextInput
              style={styles.formInput}
              value={petName}
              onChangeText={setPetName}
              placeholder="Enter pet name"
            />
          </View>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, styles.required]}>Species</Text>
            <View style={styles.typeToggleContainer}>
              <TouchableOpacity
                onPress={() => setSpecies("dog")}
                style={[
                  styles.typeToggleButton,
                  species === "dog" ? styles.typeToggleActive : styles.typeToggleInactive
                ]}
              >
                <Text style={styles.typeToggleEmoji}>🐶</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSpecies("cat")}
                style={[
                  styles.typeToggleButton,
                  species === "cat" ? styles.typeToggleActive : styles.typeToggleInactive
                ]}
              >
                <Text style={styles.typeToggleEmoji}>🐱</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, styles.required]}>Breed</Text>
            <TextInput
              style={styles.formInput}
              value={breed}
              onChangeText={setBreed}
              placeholder="Enter breed"
            />
          </View>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, styles.required]}>Sex</Text>
            <View style={styles.sexToggleContainer}>
              <TouchableOpacity
                onPress={() => setSex("male")}
                style={[
                  styles.sexToggleButton,
                  sex === "male" ? styles.sexToggleActive : styles.sexToggleInactive
                ]}
              >
                <Text style={styles.sexToggleText}>Male</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSex("female")}
                style={[
                  styles.sexToggleButton,
                  sex === "female" ? styles.sexToggleActive : styles.sexToggleInactive
                ]}
              >
                <Text style={styles.sexToggleText}>Female</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, styles.required]}>Birthdate</Text>
            <TextInput
              style={styles.formInput}
              value={birthdate}
              onChangeText={setBirthdate}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, styles.required]}>Color</Text>
            <TextInput
              style={styles.formInput}
              value={color}
              onChangeText={setColor}
              placeholder="Enter color"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Description</Text>
          <TextInput
            style={[styles.formInput, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Additional details about your pet..."
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      {/* Main Profile Photo Card */}
      <View style={styles.formCard}>
        <Text style={styles.cardHeader}>Main Profile Photo</Text>
        <View style={styles.formGroup}>
          <Text style={[styles.formLabel, styles.required]}>Pet Photo</Text>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={pickMainImage}
          >
            <Text style={styles.uploadButtonText}>
              {mainImage ? "Change Photo" : "Upload Photo"}
            </Text>
          </TouchableOpacity>
          <Text style={styles.uploadHelpText}>
            This will be the main photo displayed on your pet's profile
          </Text>
          {mainImage && (
            <Image
              source={{ uri: mainImage }}
              style={styles.photoPreview}
            />
          )}
        </View>
      </View>

      {/* Nose Print Photos Card */}
      <View style={styles.formCard}>
        <Text style={styles.cardHeader}>Nose Print Recognition Photos (5 Recommended)</Text>

        <View style={styles.nosePhotosGrid}>
          {[1, 2, 3, 4, 5].map((index) => (
            <View key={index} style={styles.nosePhotoItem}>
              <Text style={styles.nosePhotoLabel}>Nose Photo {index}</Text>
              <TouchableOpacity
                style={styles.noseUploadButton}
                onPress={() => pickNoseImage(index - 1)}
              >
                <Text style={styles.noseUploadButtonText}>
                  {noseImages[index - 1] ? "Change" : "Upload"}
                </Text>
              </TouchableOpacity>

              {noseImages.map((image, imgIndex) => (
                imgIndex === index - 1 && image ? (
                  <Image
                    key={imgIndex}
                    source={{ uri: image }}
                    style={styles.nosePhotoPreview}
                  />
                ) : imgIndex === index - 1 && !image ? (
                  <View key={imgIndex} style={[styles.nosePhotoPreview, styles.emptyImagePlaceholder]}>
                    <Text style={styles.placeholderText}>Photo {index}</Text>
                  </View>
                ) : null
              ))}
            </View>
          ))}
        </View>

        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>Tips for better nose print recognition:</Text>
          <Text style={styles.tipsText}>
            • Take photos in good lighting{"\n"}
            • Get close to the nose (but not too close){"\n"}
            • Capture from different angles{"\n"}
            • Ensure the nose is clean and visible{"\n"}
            • Avoid blurry or dark photos
          </Text>
        </View>
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          (!petName || !breed || !color) && styles.submitButtonDisabled
        ]}
        onPress={handleAddPet}
        disabled={!petName || !breed || !color || uploading}
      >
        {uploading ? (
          <>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.submitButtonText}>
              Uploading... {uploadProgress}%
            </Text>
          </>
        ) : (
          <Text style={styles.submitButtonText}>Add Pet & Upload Photos</Text>
        )}
      </TouchableOpacity>

      {/* Progress Bar */}
      {uploading && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${uploadProgress}%` }
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {uploadProgress < 100 ? "Uploading..." : "Complete!"}
          </Text>
        </View>
      )}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.yellowHeader} />

        {/* Profile Info */}
        <TouchableOpacity 
          style={styles.profilePhotoWrapper}
          onPress={() => setActiveTab("editProfile")}
        >
          <View style={styles.profilePhoto}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#21B100', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: 36, fontWeight: 'bold', color: '#fff' }}>
                  {ownerProfile.first_name?.charAt(0) || ownerProfile.last_name?.charAt(0) || user.email?.charAt(0) || '?'}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.editIcon}>
            <Text style={styles.editIconText}>✎</Text>
          </View>
        </TouchableOpacity>
        
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>
            {ownerProfile.first_name || ownerProfile.last_name 
              ? `${ownerProfile.first_name} ${ownerProfile.last_name}`.trim()
              : 'Pet Owner'
            }
          </Text>
          <Text style={styles.profileEmail}>Email: {user.email}</Text>
          {ownerProfile.contact_number && (
            <Text style={styles.profileEmail}>Phone: {ownerProfile.contact_number}</Text>
          )}
          {ownerProfile.address && (
            <Text style={styles.profileEmail} numberOfLines={2}>
              Address: {ownerProfile.address}
            </Text>
          )}
          {ownerProfile.ownerId && (
            <Text style={styles.profileId}>Owner ID: {ownerProfile.ownerId}</Text>
          )}
        </View>

        {/* Feature Tabs */}
        <View style={styles.featureWrapper}>
          <View style={styles.featureRow}>
            {["myPets", "addPet", "editProfile"].map((tab) => (
              <View key={tab} style={styles.featureItem}>
                <TouchableOpacity
                  onPress={() => setActiveTab(tab as any)}
                  style={[
                    styles.featureButton,
                    {
                      backgroundColor: activeTab === tab ? "#21B100" : "#9CA3AF",
                      width: 60,
                      height: 60,
                      borderRadius: 30,
                    }
                  ]}
                >
                  <Text style={styles.featureEmoji}>
                    {tab === "myPets" ? "🐾" : tab === "addPet" ? "➕" : "👤"}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.featureLabel}>
                  {tab === "myPets" ? "My Pets" : tab === "addPet" ? "Add Pet" : "Profile"}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === "myPets" ? renderMyPetsTab() : 
           activeTab === "addPet" ? renderAddPetTab() : 
           renderEditProfileTab()}
        </View>

        {/* Logout */}
        <View style={styles.logoutWrapper}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ReportScreen({ navigation, route }: any) {
  const [userName, setUserName] = useState('');
  const [contact, setContact] = useState('');
  const [dogDescription, setDogDescription] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const [locationAddress, setLocationAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'form' | 'map'>('form');

  // Function to get address from coordinates
  const getAddressFromCoordinates = async (lat: number, lng: number) => {
    try {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (error) {
      console.error('Error getting address:', error);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  const handleLocationSelect = async (location: {latitude: number; longitude: number}) => {
    setSelectedLocation(location);
    const address = await getAddressFromCoordinates(location.latitude, location.longitude);
    setLocationAddress(address);
    setCurrentScreen('form'); // Return to form screen
  };

  const handleSubmitReport = async () => {
    if (!userName || !contact || !dogDescription || !selectedLocation) {
      Alert.alert('Error', 'Please fill all fields and select a location');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'You must be logged in to submit a report');
        setIsSubmitting(false);
        return;
      }

      const reportData = {
        user_name: userName,
        contact: contact,
        dog_description: dogDescription,
        location: {
          coordinates: selectedLocation,
          address: locationAddress
        },
        user_id: user.uid,
        user_email: user.email,
        created_at: firestore.FieldValue.serverTimestamp(),
        status: 'pending',
        report_type: 'lost_dog'
      };

      await firestore().collection('reports').add(reportData);

      Alert.alert('Success', 'Report submitted successfully!');
      
      // Reset form
      setUserName('');
      setContact('');
      setDogDescription('');
      setSelectedLocation(null);
      setLocationAddress('');
      
    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Map Screen
  if (currentScreen === 'map') {
    return (
      <SafeAreaView style={reportStyles.container}>
        <View style={reportStyles.mapHeader}>
          <TouchableOpacity 
            onPress={() => setCurrentScreen('form')}
            style={reportStyles.backButton}
          >
            <Text style={reportStyles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={reportStyles.mapTitle}>Select Location</Text>
        </View>
        
        <MapPickerScreen 
          onLocationSelect={handleLocationSelect}
          onBack={() => setCurrentScreen('form')}
        />
      </SafeAreaView>
    );
  }

  // Main Form Screen (your existing JSX remains the same)
  return (
    <SafeAreaView style={reportStyles.container}>
      <ScrollView contentContainerStyle={reportStyles.scrollContent}>
        <Text style={reportStyles.title}>Report Lost Dog</Text>
        <Text style={reportStyles.subtitle}>Help reunite a lost dog with its owner</Text>

        {/* User Information */}
        <View style={reportStyles.section}>
          <Text style={reportStyles.sectionTitle}>Your Information</Text>
          
          <TextInput
            style={reportStyles.input}
            placeholder="Your Name *"
            value={userName}
            onChangeText={setUserName}
            placeholderTextColor="#999"
          />
          
          <TextInput
            style={reportStyles.input}
            placeholder="Contact Number *"
            value={contact}
            onChangeText={setContact}
            placeholderTextColor="#999"
            keyboardType="phone-pad"
          />
        </View>

        {/* Dog Description */}
        <View style={reportStyles.section}>
          <Text style={reportStyles.sectionTitle}>Pet Information</Text>
          
          <TextInput
            style={[reportStyles.input, reportStyles.textArea]}
            placeholder="Describe the pet (breed, color, size, distinctive features, collar, etc.) *"
            value={dogDescription}
            onChangeText={setDogDescription}
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Location Selection */}
        <View style={reportStyles.section}>
          <Text style={reportStyles.sectionTitle}>Last Seen Location</Text>
          
          <TouchableOpacity 
            style={reportStyles.locationButton}
            onPress={() => setCurrentScreen('map')}
          >
            <Text style={reportStyles.locationButtonText}>
              {selectedLocation ? 'Change Location' : 'Select Location on Map'}
            </Text>
          </TouchableOpacity>
          
          {locationAddress ? (
            <View style={reportStyles.locationInfo}>
              <Text style={reportStyles.locationLabel}>Selected Location:</Text>
              <Text style={reportStyles.locationAddress}>{locationAddress}</Text>
            </View>
          ) : (
            <Text style={reportStyles.locationHint}>Please select a location on the map</Text>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={[
            reportStyles.submitButton, 
            (!userName || !contact || !dogDescription || !selectedLocation) && reportStyles.submitButtonDisabled
          ]}
          onPress={handleSubmitReport}
          disabled={!userName || !contact || !dogDescription || !selectedLocation || isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={reportStyles.submitButtonText}>Submit Report</Text>
          )}
        </TouchableOpacity>

        {/* Info Note */}
        <View style={reportStyles.noteContainer}>
          <Text style={reportStyles.noteText}>
            📍 Your report will be visible to other users who can help locate the dog.{'\n'}
            🔒 Your contact information will only be shared when someone finds a matching dog.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


export default function DogOwnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#d4ffd8',
        tabBarStyle: {
          backgroundColor: '#24a922ff',
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false,
        tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => {
          let iconName = '';

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Adopt':
              iconName = focused ? 'heart' : 'heart-outline';
              break;
            case 'Report':
              iconName = focused ? 'document-text' : 'document-text-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }

          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Adopt" component={AdoptScreen} />
      <Tab.Screen name="Report" component={ReportScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}



// Styles for Pet Details Modal
const detailStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxHeight: '85%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    width: 35,
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#333',
    fontWeight: 'bold',
  },
  petImage: {
    width: '100%',
    height: 250,
    borderRadius: 15,
    marginBottom: 20,
  },
  petName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoSection: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
  descriptionText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  buttonContainer: {
    marginTop: 10,
    marginBottom: 10,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
   tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#21B100',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },

  // Records Styles
  recordsContainer: {
    marginBottom: 20,
  },
  recordCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#21B100',
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  recordGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  recordItem: {
    width: '48%',
    marginBottom: 8,
  },
  recordLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  recordValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  recordSection: {
    marginBottom: 10,
  },
  recordSectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  recordSectionText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  recordDate: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 5,
  },

  // Vaccine Specific Styles
  vaccineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  vaccineType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },

  // Deworming Specific Styles
  dewormingMedication: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },

  // Loading and No Records Styles
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  noRecordsContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginVertical: 10,
  },
  noRecordsText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  noRecordsSubText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  
});


// Styles report Modal
const reportStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 15,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  locationButton: {
    backgroundColor: '#21B100',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  locationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  locationInfo: {
    backgroundColor: '#f0f9ff',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#21B100',
  },
  locationLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  locationAddress: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  locationHint: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 10,
  },
  submitButton: {
    backgroundColor: '#21B100',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#a0a0a0',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  noteContainer: {
    backgroundColor: '#fff8e1',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  noteText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  // Map Styles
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
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 20,
  },
  mapInstruction: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
  },
  mapButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mapCancelButton: {
    flex: 1,
    backgroundColor: '#6c757d',
    padding: 15,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  mapCancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mapConfirmButton: {
    flex: 2,
    backgroundColor: '#21B100',
    padding: 15,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center',
  },
  mapConfirmButtonDisabled: {
    backgroundColor: '#a0a0a0',
  },
  mapConfirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

