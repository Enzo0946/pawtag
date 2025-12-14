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
  PermissionsAndroid,
  Platform,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";
import { dogOwnerStyles as styles } from "../styles/style";
import MapScreen from "./mapscreen";
import { useNavigation, StackActions } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Timestamp } from "firebase/firestore";
import { db, authInstance as auth, storageInstance as storage } from "../firebaseConfig";
import firestore from "@react-native-firebase/firestore";

// Image resolver function
async function resolveImage(path?: string): Promise<string> {
  if (!path) return "https://placekitten.com/200/200";
  if (path.startsWith("http")) return path;
  try {
    const cleanPath = path.split(".app/")[1] || path;
    const fileRef = storage.ref(cleanPath);
    return await fileRef.getDownloadURL();
  } catch (err) {
    return "https://placekitten.com/200/200";
  }
}

// Add ImagePicker and types
const ImagePicker = require('react-native-image-picker');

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

type RootStackParamList = {
  SignIn: undefined;
  dogcatcher: undefined;
  guest: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Tab = createBottomTabNavigator();
const { width: screenWidth } = Dimensions.get('window');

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

type AdoptionStatus = "pending" | "approved" | "available" | "reserved" | "adopted";

function HomeScreen() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [lostPets, setLostPets] = useState<Pet[]>([]);
  const [search, setSearch] = useState("");
  const [currentScreen, setCurrentScreen] = useState<"home" | "map" | "allPets" | "lostPets">("home");
  const [selectedPetLocation, setSelectedPetLocation] = useState<any>(null);
  
  // Add scan/upload states
  const [photo, setPhoto] = useState<PhotoAsset | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const SERVER_URLS = ['https://web-production-22641.up.railway.app'];

  // Camera Permission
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

  // Take Photo Function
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
          handleIdentifyPet(response.assets[0]); // Auto-identify after taking photo
        }
      },
    );
  };

  // Upload Photo Function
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
          handleIdentifyPet(response.assets[0]); // Auto-identify after uploading
        }
      },
    );
  };

  // Identify Pet Function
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

  useEffect(() => {
    const unsubscribe = firestore()
      .collection("pets")
      .onSnapshot(
        (snapshot) => {
          const petList: Pet[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Pet[];
          setPets(petList);
        },
        (error) => {
          console.error("Error fetching pets:", error);
        }
      );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
  const unsubscribe = firestore()
    .collection("lost_and_found")
    .where("report_type", "==", "Lost")
    .where("status", "==", "Pending")
    .onSnapshot(async (snapshot) => {
      console.log("📍 Total documents in query:", snapshot.size);
      console.log("📍 Document IDs:", snapshot.docs.map(doc => doc.id));
      
      const parsed: Pet[] = await Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = doc.data();
          console.log(`\n--- Processing ${doc.id} ---`);
          console.log("Report type:", data.report_type);
          console.log("Status:", data.status);
          console.log("Pet ID reference:", data.pet_id);
          
          let petData: any = {};
          if (data.pet_id) {
            try {
              let petDoc;
              if (typeof data.pet_id === 'string') {
                const petId = data.pet_id.split('/').pop();
                console.log("Extracted pet ID:", petId);
                petDoc = await firestore().collection('pets').doc(petId).get();
              } else if (data.pet_id.get) {
                petDoc = await data.pet_id.get();
              }
              
              if (petDoc && petDoc.exists) {
                petData = petDoc.data();
                console.log("Pet name:", petData.name);
                console.log("Pet species:", petData.species);
              } else {
                console.log("❌ Pet document doesn't exist!");
              }
            } catch (error) {
              console.error("❌ Error fetching pet:", error);
            }
          }
          
          const resolvedImage = await resolveImage(petData.image_path || "");
          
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
      
      console.log("\n✅ Final parsed pets count:", parsed.length);
      console.log("Pet names:", parsed.map(p => p.name));
      setLostPets(parsed);
    });
  return () => unsubscribe();
}, []);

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
      Alert.alert("Location not available", "This pet has no coordinates saved.");
    }
  };

  const handleBackFromMap = () => {
    setCurrentScreen("home");
    setSelectedPetLocation(null);
  };

  if (currentScreen === "map") {
    return <MapScreen petLocation={selectedPetLocation} onBack={handleBackFromMap} />;
  }

  if (currentScreen === "allPets") {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <View style={{ padding: 20 }}>
          <TouchableOpacity onPress={() => setCurrentScreen("home")} style={{ marginBottom: 20 }}>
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
                <ImageWithLoading uri={item.image_path || ""} style={{ width: "100%", height: 120, borderRadius: 10 }} />
                <Text style={{ fontWeight: "bold", fontSize: 16, marginTop: 8, textAlign: "center" }}>{item.name}</Text>
                <Text style={{ color: "#555", textAlign: "center", fontSize: 14 }}>{item.species} • {item.breed}</Text>
              </View>
            )}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (currentScreen === "lostPets") {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <TouchableOpacity onPress={() => setCurrentScreen("home")} style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 18, color: "#21B100", fontWeight: "bold" }}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.lostHeading}>All Lost Pets</Text>
          {lostPets.length > 0 ? (
            lostPets.map((pet) => (
              <View key={pet.id} style={[styles.lostPetCard, { marginBottom: 15 }]}>
                <ImageWithLoading uri={pet.image_path as string} style={styles.lostPetImage} />
                <View style={styles.lostPetInfo}>
                  <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 5 }}>{pet.name}</Text>
                  <Text style={{ color: "#666", marginBottom: 10 }}>{pet.breed} • {pet.species}</Text>
                  <View style={styles.lostPetRow}>
                    <Text style={styles.lostPetLabel}>Date lost:</Text>
                    <Text style={styles.lostPetValue}>{pet.dateLost || "Unknown"}</Text>
                  </View>
                  <View style={styles.lostPetRow}>
                    <Text style={styles.lostPetLabel}>Location:</Text>
                    <Text style={styles.lostPetValue}>{pet.location || "Unknown"}</Text>
                  </View>
                  <TouchableOpacity style={[styles.showMapButton, { marginTop: 10 }]} onPress={() => handleShowMap(pet.id)}>
                    <Text style={styles.showMapButtonText}>Show Map</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={{ color: "#555", textAlign: "center", marginTop: 20 }}>No lost pets found</Text>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.findFriendHeader}>
          <Text style={styles.findFriendHeadline}>
            Let's find a <Text style={styles.highlightYellow}>Cute friend</Text>
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <TextInput value={search} onChangeText={setSearch} placeholder="Search pet" placeholderTextColor="#999" style={styles.searchInput} />
          <TouchableOpacity style={styles.searchButton}><Text style={styles.searchButtonText}>🔍</Text></TouchableOpacity>
        </View>

        <View style={styles.registerStats}>
          <Image source={require("../../assets/dogncat.png")} style={{ width: "100%", height: 200, resizeMode: "cover", borderRadius: 10 }} />
          <Text style={styles.registeredCountText}>{pets.length}</Text>
          <Text style={styles.registeredCountLabel}>Registered Dogs and Cats</Text>
          <Text style={styles.registeredCountNote}>Register and get your pets vaccinated</Text>
        </View>

        {/* Updated Buttons with Scan/Upload Functionality */}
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

        {/* Show current photo if available */}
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

        <Text style={styles.adoptionHeadline}>All Pets</Text>
        <View style={styles.adoptionExploreHeader}>
          <Text style={styles.adoptionExploreText}>Explore</Text>
          <TouchableOpacity onPress={() => setCurrentScreen("allPets")}><Text style={styles.seeAllText}>See all</Text></TouchableOpacity>
        </View>

        <FlatList
          data={pets}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 10, paddingVertical: 20 }}
          renderItem={({ item }) => (
            <View style={{ width: 160, marginRight: 15, backgroundColor: "#fff", borderRadius: 12, padding: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5, alignItems: "center" }}>
              <ImageWithLoading uri={item.image_path || ""} style={{ width: "100%", height: 120, borderRadius: 10 }} />
              <Text style={{ fontWeight: "bold", fontSize: 16, marginTop: 8, textAlign: "center" }}>{item.name}</Text>
              <Text style={{ color: "#555", textAlign: "center", fontSize: 14 }}>{item.species} • {item.breed}</Text>
            </View>
          )}
        />

        <View style={styles.lostSection}>
          <Text style={styles.lostHeading}>Lost</Text>
          <View style={styles.adoptionExploreHeader}>
            <Text style={styles.adoptionExploreText}>Explore</Text>
            <TouchableOpacity onPress={() => setCurrentScreen("lostPets")}><Text style={styles.seeAllText}>See all</Text></TouchableOpacity>
          </View>
          {lostPets.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 10 }} style={{ maxHeight: 200 }}>
              {lostPets.map((pet) => (
                <View key={pet.id} style={[styles.lostPetCard, { width: 300, marginRight: 15 }]}>
                  <ImageWithLoading uri={pet.image_path as string} style={styles.lostPetImage} />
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
                    <TouchableOpacity style={styles.showMapButton} onPress={() => handleShowMap(pet.id)}>
                      <Text style={styles.showMapButtonText}>Show Map</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ color: "#555", textAlign: "center", marginTop: 20 }}>No lost pets found</Text>
          )}
          <View style={styles.quoteCard}>
            <Text style={styles.quoteIcon}>🐾</Text>
            <Text style={styles.quoteText}>Find new Pet and help them reunite with their owner.{'\n'}Be happy and love your pet</Text>
            <Text style={styles.quoteAuthor}>-PawTag</Text>
          </View>
        </View>

        {/* Rest of your existing content remains the same */}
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

// GUEST ADOPT SCREEN - Read-only, no adoption functionality
export function AdoptScreen() {
  const [search, setSearch] = useState("");
  const [selectedPetType, setSelectedPetType] = useState<"dog" | "cat">("dog");
  const [activeTab, setActiveTab] = useState<"lost" | "adopt">("lost");
  const [currentScreen, setCurrentScreen] = useState<"adopt" | "map" | "details">("adopt");
  const [selectedPetLocation, setSelectedPetLocation] = useState<any>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetDetails, setSelectedPetDetails] = useState<Pet | null>(null);

  // Add scan/upload states for AdoptScreen too
  const [photo, setPhoto] = useState<PhotoAsset | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const SERVER_URLS = ['https://pet-nose-api-production.up.railway.app'];

  // Camera Permission (same as above)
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

  // Take Photo Function (same as above)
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
          handleIdentifyPet(response.assets[0]);
        }
      },
    );
  };

  // Upload Photo Function (same as above)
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
          handleIdentifyPet(response.assets[0]);
        }
      },
    );
  };

  // Identify Pet Function (same as above)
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

      const petDoc = await firestore().collection('pets').doc(best.pet_id).get();
      if (!petDoc.exists) {
        Alert.alert('Error', 'Pet record not found.');
        return;
      }
      const petData = petDoc.data();

      const ownerIdFromPet = (petData?.owner_id || petData?.ownerId || '').trim();
      const ownerDoc = await firestore().collection('owners').doc(ownerIdFromPet).get();
      const ownerData = ownerDoc.exists() ? ownerDoc.data() : null;
      const ownerFullName = ownerData ? `${ownerData.first_name} ${ownerData.last_name}` : 'N/A';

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
        `Confidence: ${(accuracyScore * 100).toFixed(1)}%`,
        [{ text: 'OK', style: 'default' }]
      );

    } catch (err: any) {
      console.error('Identify error:', err);
      Alert.alert('Identification Failed', err.message || 'Could not identify pet. Please try again.');
    } finally {
      setIdentifying(false);
    }
  };

  useEffect(() => {
    setPets([]);
    if (activeTab === "adopt") {
      const petsRef = firestore().collection("pets");
      const unsubscribe = petsRef.where("registration_status", "==", "For Adoption").onSnapshot(async (snapshot) => {
        const allPets: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const pet = { id: doc.id, ...doc.data() } as Pet;
            return { ...pet, image_path: await resolveImage(pet.image_path) };
          })
        );
        setPets(allPets);
      });
      return () => unsubscribe();
    } else {
      const lostPetsRef = firestore().collection("lost_and_found");
      const unsubscribe = lostPetsRef.where("report_type", "==", "Lost").where("status", "==", "Pending").onSnapshot(async (snapshot) => {
        const lostPets: Pet[] = await Promise.all(
          snapshot.docs.map(async (doc) => {
            const data = doc.data();
            let petData: any = {};
            if (data.pet_id) {
              try {
                let petDoc;
                if (typeof data.pet_id === 'string') {
                  const petId = data.pet_id.split('/').pop();
                  petDoc = await firestore().collection('pets').doc(petId).get();
                } else if (data.pet_id.get) {
                  petDoc = await data.pet_id.get();
                }
                if (petDoc && petDoc.exists) {
                  petData = petDoc.data();
                }
              } catch (error) {
                console.error("Error fetching pet:", error);
              }
            }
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
              dateLost: data.report_date ? new Date(data.report_date.seconds * 1000).toLocaleDateString() : "Unknown",
              image_path: await resolveImage(petData.image_path || ""),
              registration_status: "Lost",
              report_type: data.report_type,
              status: data.status,
            } as Pet;
            return pet;
          })
        );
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

  const handleShowDetails = (petId: string) => {
    const pet = pets.find((p) => p.id === petId);
    if (pet) {
      setSelectedPetDetails(pet);
      setCurrentScreen("details");
    }
  };

  // Guest cannot adopt - show login prompt
  const handleAdoptAttempt = () => {
    Alert.alert("Sign in Required", "Please sign in to adopt pets.");
  };

  if (currentScreen === "map") {
    return <MapScreen petLocation={selectedPetLocation} onBack={handleBackFromMap} />;
  }

  if (currentScreen === "details" && selectedPetDetails) {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity onPress={() => { setCurrentScreen("adopt"); setSelectedPetDetails(null); }} style={[styles.showMapButton, { alignSelf: "flex-start", marginVertical: 10 }]}>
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
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: "#9CA3AF" }]} onPress={handleAdoptAttempt}>
              <Text style={styles.actionButtonText}>Sign in to Adopt</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const filteredPets = pets.filter((pet) => {
    const matchesType = pet.species?.toLowerCase() === selectedPetType;
    const matchesSearch = search === "" || pet.name?.toLowerCase().includes(search.toLowerCase()) || pet.breed?.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.innerWrapper}>
          <Text style={styles.sectionTitle}>{activeTab === "lost" ? "Lost Pets" : "Pets for Adoption"}</Text>
          
          
          {/* Show current photo if available */}
          {photo && (
            <View style={{ alignItems: 'center', marginVertical: 10 }}>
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

          <View style={styles.searchContainer}>
            <TextInput value={search} onChangeText={setSearch} placeholder="Search" placeholderTextColor="#999" style={styles.searchInput} />
          </View>
          <View style={styles.tabContainer}>
            <TouchableOpacity onPress={() => setActiveTab("lost")} style={[styles.tabButton, activeTab === "lost" && styles.tabButtonActiveLost]}>
              <Text style={[styles.tabText, activeTab === "lost" && styles.tabTextActiveLost]}>Lost pets</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setActiveTab("adopt")} style={[styles.tabButton, activeTab === "adopt" && styles.tabButtonActiveAdopt]}>
              <Text style={[styles.tabText, activeTab === "adopt" && styles.tabTextActiveAdopt]}>Adopt pets</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.typeToggleContainer}>
            <TouchableOpacity onPress={() => setSelectedPetType("dog")} style={[styles.typeToggleButton, selectedPetType === "dog" ? styles.typeToggleActive : styles.typeToggleInactive]}>
              <Text style={styles.typeToggleEmoji}>🐶</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelectedPetType("cat")} style={[styles.typeToggleButton, selectedPetType === "cat" ? styles.typeToggleActive : styles.typeToggleInactive]}>
              <Text style={styles.typeToggleEmoji}>🐱</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.availableText}>
            {activeTab === "lost" ? "Lost" : "Available"} {selectedPetType}s <Text style={styles.countText}>{filteredPets.length}</Text>
          </Text>
          {filteredPets.map((pet) => {
            const status = pet.adoption_status?.toLowerCase() || "for adoption";
            let badgeText = "Available";
            let badgeColor = "#2ecc71";
            if (status === "reserved") {
              badgeText = "Reserved";
              badgeColor = "#e74c3c";
            } else if (status === "adopted") {
              badgeText = "Adopted";
              badgeColor = "#1565c0";
            }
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
                    <TouchableOpacity style={[styles.actionButton, { backgroundColor: "#9CA3AF" }]} onPress={handleAdoptAttempt}>
                      <Text style={styles.actionButtonText}>Sign in to Adopt</Text>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// No Profile Screen for guests
function GuestInfoScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={{ padding: 20, alignItems: "center", paddingTop: 100 }}>
        <Text style={{ fontSize: 24, fontWeight: "bold", color: "#21B100", marginBottom: 20 }}>Guest Mode</Text>
        <Text style={{ fontSize: 16, textAlign: "center", color: "#666", marginBottom: 40 }}>
          You're browsing as a guest. Sign in to access full features including pet adoption and profile management.
        </Text>
        <TouchableOpacity style={[styles.actionButton, { width: 200 }]} onPress={() => navigation.dispatch(StackActions.replace("SignIn"))}>
          <Text style={styles.actionButtonText}>Sign In</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function GuestTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#d4ffd8',
        tabBarStyle: {
          backgroundColor: '#21B100',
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
            case 'Info':
              iconName = focused ? 'information-circle' : 'information-circle-outline';
              break;
          }
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Adopt" component={AdoptScreen} /> 
      <Tab.Screen name="Info" component={GuestInfoScreen} />
    </Tab.Navigator>
  );
}