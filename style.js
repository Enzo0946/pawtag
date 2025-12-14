
import { StyleSheet } from 'react-native';

export const green = '#147219';
export const lightGreen = '#bbd4b9';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: green,
  },

  
  inner: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  logoImage: {
  width: 200,
  height: 68,
  borderRadius: 32,
  marginBottom: 12,
},
  logoContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
  },
  logoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: lightGreen,
    marginBottom: 12,
  },
  logoText: {
    color: lightGreen,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 1.2,
  },
  welcomeText: {
    color: 'white',
    fontSize: 16,
    marginTop: 10,
  },
  appName: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 30,
    marginTop: 4,
  },
  formContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingVertical: 30,
    paddingHorizontal: 30,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 25,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: lightGreen,
  },
  tabText: {
    color: '#a2b09c',
    fontWeight: '600',
    fontSize: 18,
  },
  tabTextActive: {
    color: green,
    fontWeight: '700',
  },
  label: {
    fontSize: 14,
    color: '#606060',
    marginBottom: 6,
  },
  input: {
    borderColor: lightGreen,
    borderWidth: 1.5,
    borderRadius: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    color: '#333',
    fontSize: 16,
    marginBottom: 18,
  },
  signInButton: {
    backgroundColor: green,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  signInButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 18,
  },
  forgotPasswordButton: {
    marginTop: 15,
    alignItems: 'center',
  },
  forgotPasswordText: {
    color: green,
    fontWeight: '600',
    fontSize: 14,
  },
  signUpRolesContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  signInAsText: {
    fontSize: 20,
    marginBottom: 40,
    fontWeight: '600',
    color: '#404040',
  },
  roleButton: {
    backgroundColor: green,
    width: '80%',
    borderRadius: 25,
    paddingVertical: 14,
    marginBottom: 20,
    alignItems: 'center',
  },
  roleButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 18,
  },

  //Modal desc
  modalContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: 'rgba(0,0,0,0.5)',
},
modalContent: {
  width: '85%',
  backgroundColor: '#fff',
  padding: 20,
  borderRadius: 12,
  elevation: 5,
},
input: {
  height: 45,
  borderColor: '#ccc',
  borderWidth: 1,
  borderRadius: 10,
  paddingHorizontal: 10,
  marginBottom: 15,
  fontSize: 16,
  backgroundColor: '#fff',
},
// Add these styles to your existing styles object in style.ts

passwordContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  borderWidth: 1.5,
  borderColor: '#bbd4b9',
  borderRadius: 15,
  backgroundColor: '#fff',
  marginBottom: 12,
  paddingRight: 10,
},
passwordInput: {
  flex: 1,
  height: 50,
  paddingHorizontal: 15,
  fontSize: 16,
  color: '#2d3748',
},
eyeButton: {
  padding: 10,
  justifyContent: 'center',
  alignItems: 'center',
},
eyeIcon: {
  fontSize: 20,
},


});

// NEW: dog owner screen styles
export const dogOwnerStyles = StyleSheet.create({
 screenContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screenContainerCentered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  findFriendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 20,
  },
  findFriendHeadline: {
    fontSize: 20,
    fontWeight: '600',
    color: '#21B100',
  },
  highlightYellow: {
    color: '#FFCF44',
  },
  menuIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#21B100',
  },
  searchContainer: {
    flexDirection: 'row',
    marginHorizontal: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F4F9EC',
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 15,
  },
  searchButton: {
    marginLeft: 10,
    backgroundColor: '#E3B800',
    borderRadius: 30,
    padding: 8,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 18,
  },
  registerStats: {
    backgroundColor: '#FCEB00',
    marginHorizontal: 15,
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
  },
  registeredCountText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#21B100',
    marginTop: 10,
  },
  registeredCountLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#21B100',
  },
  registeredCountNote: {
    fontSize: 12,
    color: '#21B100',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 15,
    alignItems: 'center',
  },
  buttonsRowOutside: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginHorizontal: 15,
  marginBottom: 20,
  gap: 10, // optional spacing between buttons (use if supported)
},
  actionButtonText: {
    fontWeight: '700',
    color: '#fff',
  },
  adoptionHeadline: {
    fontSize: 18,
    fontWeight: '700',
    color: '#21B100',
    marginLeft: 15,
    marginBottom: 10,
  },
  adoptionExploreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 15,
    marginBottom: 10,
    alignItems: 'center',
  },
  adoptionExploreText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#21B100',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFCF44',
  },
  adoptionCard: {
    backgroundColor: '#F4F9EC',
    marginHorizontal: 15,
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
  },
  adoptionCardImage: {
    width: 200,
    height: 200,
    borderRadius: 15,
    marginBottom: 10,
  },
  adoptionCardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#21B100',
    marginBottom: 10,
  },
  adoptionCardButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
  },
  adoptButtonSecondary: {
    backgroundColor: '#E3B800',
    borderRadius: 15,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  adoptButtonTextSecondary: {
    fontWeight: '700',
    color: '#fff',
  },
  showProfileText: {
    fontWeight: '700',
    color: '#21B100',
    alignSelf: 'center',
    marginTop: 10,
  },
  tabIcon: {
    fontSize: 18,
    fontWeight: '600',
  },
  tabIconFocused: {
    color: '#fff',
  },
  screenContainer: { flex: 1, backgroundColor: '#fff' },
  screenContainerCentered: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabHeadline: {
    fontSize: 20,
    fontWeight: '700',
    color: '#21B100',
    margin: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F4F9EC',
    height: 38,
    borderRadius: 20,
    paddingHorizontal: 15,
    fontSize: 14,
  },
  searchButton: {
    marginLeft: 10,
    backgroundColor: '#E3B800',
    borderRadius: 30,
    padding: 8,
  },
  searchButtonText: { color: '#fff', fontSize: 18 },
  petTypeToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
  },
  petTypeToggle: {
    marginHorizontal: 15,
    backgroundColor: '#F4F9EC',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 20,
  },
  petTypeToggleSelected: {
    backgroundColor: '#E3B800',
  },
  petTypeToggleText: {
    fontSize: 18,
    color: '#999',
  },
  petTypeToggleTextSelected: {
    color: '#fff',
  },
  availableCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#21B100',
    marginLeft: 25,
    marginBottom: 15,
  },
  petCard: {
    flexDirection: 'row',
    backgroundColor: '#000000ff',
    borderRadius: 20,
    marginHorizontal: 15,
    marginVertical: 8,
    padding: 12,
    alignItems: 'center',
  },
  petImage: {
    width: 90,
    height: 90,
    borderRadius: 20,
    marginRight: 12,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#21B100',
  },
  petDetails: {
    fontSize: 12,
    color: '#444',
  },
  adoptButton: {
    marginTop: 10,
    backgroundColor: '#21B100',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  adoptButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  tabIcon: {
    fontSize: 14,
    color: '#898989',
  },
  tabIconFocused: {
    color: '#21B100',
  },
  profileContainer: {
  alignItems: 'center',
  paddingTop: 30,
  paddingHorizontal: 20,
},
profileImage: {
  width: 100,
  height: 100,
  borderRadius: 50,
  marginBottom: 15,
},
profileName: {
  fontSize: 20,
  fontWeight: '700',
  color: '#21B100',
  marginBottom: 4,
},
profileEmail: {
  fontSize: 14,
  color: '#777',
  marginBottom: 20,
},
profileDetailsBox: {
  width: '100%',
  backgroundColor: '#F4F9EC',
  borderRadius: 15,
  padding: 15,
  marginBottom: 10,
},
profileDetailsLabel: {
  fontSize: 14,
  color: '#555',
},
profileDetailsValue: {
  fontSize: 18,
  fontWeight: '700',
  color: '#21B100',
},
logoutButton: {
  backgroundColor: '#E3B800',
  borderRadius: 20,
  paddingVertical: 12,
  paddingHorizontal: 30,
  marginTop: 30,
},
logoutButtonText: {
  color: '#fff',
  fontWeight: '700',
  fontSize: 16,
},
//profile
profileContainer: {
  alignItems: 'center',
  paddingTop: 30,
  paddingHorizontal: 20,
},
profileImage: {
  width: 100,
  height: 100,
  borderRadius: 50,
  marginBottom: 15,
},
profileName: {
  fontSize: 20,
  fontWeight: '700',
  color: '#21B100',
  marginBottom: 4,
},
profileEmail: {
  fontSize: 14,
  color: '#777',
  marginBottom: 20,
},
profileDetailsBox: {
  width: '100%',
  backgroundColor: '#F4F9EC',
  borderRadius: 15,
  padding: 15,
  marginBottom: 10,
},
profileDetailsLabel: {
  fontSize: 14,
  color: '#555',
},
profileDetailsValue: {
  fontSize: 18,
  fontWeight: '700',
  color: '#21B100',
},
logoutButton: {
  backgroundColor: '#E3B800',
  borderRadius: 20,
  paddingVertical: 12,
  paddingHorizontal: 30,
  marginTop: 30,
},
logoutButtonText: {
  color: '#fff',
  fontWeight: '700',
  fontSize: 16,
},

mapButton: {
  backgroundColor: '#21B100',
  padding: 12,
  borderRadius: 20,
  marginTop: 20,
  alignItems: 'center',
},
mapButtonText: {
  color: '#fff',
  fontWeight: '700',
  fontSize: 16,
},
map: {
  flex: 1, // ✅ This also works
},

modalContainer: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.5)',
  justifyContent: 'center',
  alignItems: 'center',
},
modalContent: {
  backgroundColor: '#fff',
  padding: 20,
  borderRadius: 15,
  alignItems: 'center',
  marginHorizontal: 30,
},
modalTitle: {
  fontSize: 20,
  fontWeight: '700',
  color: '#21B100',
  marginBottom: 10,
  textAlign: 'center',
},
modalText: {
  fontSize: 16,
  color: '#333',
  textAlign: 'center',
  marginBottom: 20,
},
modalButton: {
  backgroundColor: '#21B100',
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 10,
},
modalButtonText: {
  color: '#fff',
  fontWeight: '600',
  fontSize: 16,
},

adoptionCard: {
  backgroundColor: '#fff',
  padding: 10,
  borderRadius: 10,
  marginRight: 15, // Important for spacing in carousel
  width: 250, // Optional fixed width
  elevation: 3,
},

//lost cat in home
lostSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  lostHeading: {
    ...StyleSheet.flatten([{
      color: '#21B100',
      marginBottom: 15,
    }]),
    // You already have adoptionHeadline, so merge it here if needed
    fontSize: 20,
    fontWeight: '700',
  },
  adoptionExploreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adoptionExploreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#21B100',
  },
  lostPetCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginVertical: 10,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lostPetImage: {
    width: 80,
    height: 100,
    borderRadius: 12,
    marginRight: 16,
  },
  lostPetInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  lostPetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  lostPetLabel: {
    color: '#21B100',
    fontWeight: '600',
    marginRight: 8,
  },
  lostPetValue: {
    color: '#666',
  },
  showMapButton: {
    backgroundColor: '#21B100',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  showMapButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  quoteCard: {
    backgroundColor: '#FFC800',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginTop: 16,
    position: 'relative',
  },
  quoteIcon: {
    fontSize: 24,
    marginBottom: 16,
  },
  quoteText: {
    color: '#333',
    fontWeight: '500',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  quoteAuthor: {
    color: '#555',
    fontSize: 12,
    fontWeight: '600',
  },
  rabiesSection: {
    paddingTop: 20,
    paddingHorizontal: 0,
  },
  rabiesHeading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#21B100',
    textAlign: 'center',
    marginBottom: 16,
  },
  imageWrapper: {
    alignItems: 'center',
    marginBottom: 16,
  },
  rabiesImage: {
    width: '100%',
    maxWidth: 280,
    height: 180,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  infoWrapper: {
    gap: 16,
    marginBottom: 20,
  },
  paragraph: {
    color: '#333',
    lineHeight: 24,
    fontSize: 14,
    textAlign: 'justify',
  },
  listWrapper: {
    gap: 16,
  },
  listItem: {
    flexDirection: 'row',
    gap: 12,
  },
  listNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    minWidth: 24,
  },
  listText: {
    color: '#333',
    lineHeight: 24,
    fontSize: 14,
    flex: 1,
    textAlign: 'justify',
  },
  signsCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  signsHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#21B100',
    textAlign: 'center',
  },
  signsSubText: {
    textAlign: 'center',
    color: '#555',
    fontSize: 14,
    fontWeight: '500',
  },
  arrowWrapper: {
    alignItems: 'center',
  },
  arrow: {
    color: '#21B100',
    fontSize: 32,
    fontWeight: 'bold',
  },
  centerNote: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  facilityImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
    marginBottom: 20,
  },
  contactCard: {
    backgroundColor: '#e8f5e8',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 12,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  greenCircle: {
    width: 32,
    height: 32,
    backgroundColor: '#21B100',
    borderRadius: 16,
  },
  orangeCircle: {
    width: 32,
    height: 32,
    backgroundColor: '#ff8c00',
    borderRadius: 16,
  },
  contactTitle: {
    color: '#21B100',
    fontWeight: 'bold',
    fontSize: 12,
  },
  contactText: {
    color: '#21B100',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 16,
  },
  contactHotline: {
    color: '#21B100',
    fontWeight: 'bold',
    fontSize: 10,
  },
  
// New styles for Add Pet form
  addPetContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  uploadInstructions: {
    backgroundColor: '#E8F5E6',
    borderLeftWidth: 4,
    borderLeftColor: '#21B100',
    padding: 15,
    marginBottom: 20,
    borderRadius: 8,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
    lineHeight: 20,
  },
  instructionsBullets: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  cardHeader: {
    backgroundColor: '#21B100',
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    padding: 15,
  },
  ownerInfoSection: {
    backgroundColor: '#FFF9E6',
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
    padding: 12,
    margin: 15,
    marginTop: 10,
    borderRadius: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  sectionText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 15,
    marginTop: 10,
  },
  formGroup: {
    flex: 1,
    marginHorizontal: 5,
    marginBottom: 15,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  required: {
    position: 'relative',
  },
  petStatus: {
  fontWeight: '600',
  fontSize: 14,
},
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeToggleContainer: {
    flexDirection: 'row',
    marginTop: 5,
  },
  typeToggleButton: {
    width: 50,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  typeToggleActive: {
    backgroundColor: '#FFC800',
  },
  typeToggleInactive: {
    backgroundColor: '#FEF3C7',
  },
  typeToggleEmoji: {
    fontSize: 24,
  },
  sexToggleContainer: {
    flexDirection: 'row',
    marginTop: 5,
  },
  sexToggleButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    marginRight: 5,
    alignItems: 'center',
  },
  sexToggleActive: {
    backgroundColor: '#21B100',
  },
  sexToggleInactive: {
    backgroundColor: '#E8F5E6',
  },
  sexToggleText: {
    fontSize: 14,
    fontWeight: '500',
  },
  uploadButton: {
    backgroundColor: '#21B100',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  uploadHelpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
  },
  photoPreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  nosePhotosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 15,
  },
  nosePhotoItem: {
    width: '48%',
    marginBottom: 15,
  },
  nosePhotoLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  noseUploadButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  noseUploadButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  nosePhotoPreview: {
    width: '100%',
    height: 80,
    borderRadius: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  tipsContainer: {
    backgroundColor: '#FFF9E6',
    borderWidth: 1,
    borderColor: '#FFD700',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 15,
    marginBottom: 15,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: '#21B100',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  progressContainer: {
    marginTop: 20,
    marginBottom: 30,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#21B100',
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginVertical: 20,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptyStateSubText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  emptyImagePlaceholder: {
  backgroundColor: '#f0f0f0',
  justifyContent: 'center',
  alignItems: 'center',
  borderStyle: 'dashed',
  borderWidth: 1,
  borderColor: '#ccc',
},
placeholderText: {
  fontSize: 12,
  color: '#999',
  textAlign: 'center',
},




//PROFILE CREEN NA STYLE
  screenContainer: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingBottom: 120 },
  yellowHeader: {
    height: 180,
    backgroundColor: '#FFC800',
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
    position: 'relative',
  },
  profilePhotoWrapper: { position: 'absolute', top: 120, alignSelf: 'center' },
  profilePhoto: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 4,
    borderColor: '#21B100',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  profileImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  editIcon: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    backgroundColor: '#21B100',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIconText: { color: '#fff', fontSize: 12 },
  profileInfo: { paddingTop: 60, paddingHorizontal: 24, alignItems: 'center', marginBottom: 32 },
  profileName: { fontSize: 20, fontWeight: 'bold', color: '#21B100', marginBottom: 4 },
  profileId: { fontSize: 14, color: '#21B100' },
  featureWrapper: { marginHorizontal: 24, marginBottom: 24 },
  featureBox: { backgroundColor: '#E8F5E8', borderRadius: 16, padding: 16 },
  featureRow: { flexDirection: 'row', justifyContent: 'center', gap: 48 },
  featureItem: { alignItems: 'center' },
  featureButton: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  featureEmoji: { fontSize: 18 },
  featureLabel: { fontSize: 10, color: '#21B100', fontWeight: '600' },
  tabContent: { paddingHorizontal: 24, marginBottom: 24 },
  tabHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  tabHeaderIcon: { width: 32, height: 32, backgroundColor: '#21B100', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  tabHeaderIconEmoji: { fontSize: 16 },
  tabHeaderText: { fontSize: 18, fontWeight: 'bold', color: '#21B100' },
  cardList: { gap: 16 },
  petCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  petCardImage: { width: 120, height: 140, resizeMode: 'cover' },
  petCardInfo: { flex: 1, backgroundColor: '#FFC800', padding: 16, justifyContent: 'space-between' },
  petName: { fontSize: 16, fontWeight: 'bold', color: '#21B100', marginBottom: 4 },
  petBreed: { fontSize: 10, color: '#006400', marginBottom: 8 },
  petDetailsList: { gap: 4 },
  petDetail: { fontSize: 10, color: '#006400' },
  petDetailLabel: { fontWeight: '600' },
  vaccineRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  vaccineBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  vaccineBadgeText: { fontSize: 10 },
  toggleRow: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  toggleButton: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  toggleEmoji: { fontSize: 28 },
  availableText: { fontSize: 14, fontWeight: '600', color: '#21B100', marginBottom: 16 },
  adoptButton: { marginTop: 12, padding: 10, borderRadius: 8, alignItems: 'center' },
  adoptButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  imageWrapper: { position: 'relative' },
  statusBadge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  mapButton: { flex: 1, padding: 8, backgroundColor: '#21B100', borderRadius: 8, alignItems: 'center' },
  shareButton: { flex: 1, padding: 8, backgroundColor: '#9CA3AF', borderRadius: 8, alignItems: 'center' },
  actionButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  registerLostWrapper: { marginTop: 16, alignItems: 'center' },
  registerLostButton: { backgroundColor: '#FFC800', padding: 12, borderRadius: 8, alignItems: 'center' },
  registerLostText: { color: '#000', fontWeight: '600' },
  logoutWrapper: { marginTop: 24, alignItems: 'center' },
  logoutButton: { backgroundColor: '#ef4444', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  logoutText: { color: '#fff', fontWeight: '600' },


//ADOPTPET styles

  screenContainer: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingBottom: 120 },
  innerWrapper: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#21B100', marginBottom: 16 },
  searchContainer: { flexDirection: 'row', marginBottom: 16 },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, height: 40, color: '#333' },
  searchButton: { marginLeft: 8, backgroundColor: '#FFC800', borderRadius: 8, paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center' },
  searchButtonText: { fontSize: 18 },
  tabContainer: { flexDirection: 'row', gap: 32, paddingHorizontal: 20, paddingTop: 10, marginBottom: 24 },
  tabButton: { paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabButtonActiveLost: { borderBottomColor: '#FFC800' },
  tabButtonActiveAdopt: { borderBottomColor: '#21B100' },
  tabText: { fontSize: 16, fontWeight: '400', color: '#999' },
  tabTextActiveLost: { color: '#FFC800', fontWeight: '600' },
  tabTextActiveAdopt: { color: '#21B100', fontWeight: '600' },
  typeToggleContainer: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  typeToggleButton: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  typeToggleActive: { backgroundColor: '#FFC800' },
  typeToggleInactive: { backgroundColor: '#FFF3CD' },
  typeToggleEmoji: { fontSize: 24 },
  availableText: { color: '#21B100', fontWeight: '500', marginBottom: 16 },
  countText: { color: '#dc3545' },
  petCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, marginBottom: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  petImage: { width: 120, height: 140, resizeMode: 'cover' },
  petInfoContainer: { flex: 1, backgroundColor: '#f9f6edff', padding: 16, justifyContent: 'space-between' },
  petName: { fontSize: 18, fontWeight: 'bold', color: '#21B100', marginBottom: 4 },
  petBreed: { fontSize: 12, color: '#006400', marginBottom: 12 },
  petDetailsContainer: { gap: 4 },
  petDetail: { fontSize: 12, color: '#006400' },
  petDetailLabel: { fontWeight: '600' },
  actionButton: { backgroundColor: '#21B100', paddingVertical: 8, paddingHorizontal: 24, borderRadius: 20, alignSelf: 'flex-end', marginTop: 12 },
  actionButtonText: { color: '#fff', fontWeight: '600', fontSize: 12 },
  quoteCard: { backgroundColor: '#FFC800', borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 8, gap: 12 },
  quoteEmoji: { fontSize: 32 },
  quoteText: { color: '#006400', textAlign: 'center', lineHeight: 24, fontSize: 14 },
  quoteSignature: { color: '#006400', fontWeight: '500' },



  //“Rabies in Man”, “Responsibilities of Pet Owners”, “Management of Biting Dog”

  rabiesSection: {
    marginVertical: 20,
    marginHorizontal: 16, // 👈 this adds space from the left and right
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  rabiesHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#21B100',
    marginBottom: 12,
    textAlign: 'center',
  },
  infoWrapper: {
    gap: 8,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    textAlign: 'justify',
  },

  profileEmail: {
  fontSize: 14,
  color: "#444",
  marginTop: 4,
},
profileContact: {
  fontSize: 14,
  color: "#444",
  marginTop: 2,
},





viewReservationButton: {
  backgroundColor: "#f39c12",
  paddingVertical: 10,
  borderRadius: 8,
  alignItems: "center",
  marginTop: 5,
},
modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
},
modalContent: {
  width: "90%",
  backgroundColor: "#fff",
  padding: 20,
  borderRadius: 10,
},
modalTitle: {
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 10,
},
reservedBadge: {
  position: "absolute",
  top: 10,
  right: 10,
  backgroundColor: "#e74c3c",
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 4,
  zIndex: 10,
},
reservedBadgeText: {
  color: "#fff",
  fontWeight: "bold",
  fontSize: 12,
},
modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#2e7d32',
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },


  // make the "Adopt Now" and "View Reservation" buttons smaller,

  actionButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,      // smaller vertical padding
    paddingHorizontal: 12,   // smaller horizontal padding
    borderRadius: 6,
    alignItems: "center",
    marginTop: 8,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 14,           // smaller text
    fontWeight: "500",
  },
  viewReservationButton: {
    backgroundColor: "#e74c3c",
    paddingVertical: 6,      // same smaller padding
    paddingHorizontal: 12,
  },




  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
    fontSize: 16,
    color: "#333",
  },


  inputField: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginVertical: 5,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },


// Add these to your existing styles in style.js
cardHeaderRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 15,
},
autoFillButton: {
  backgroundColor: '#4CAF50',
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 6,
},
autoFillButtonText: {
  color: '#fff',
  fontSize: 12,
  fontWeight: '600',
},
autoFillInfo: {
  backgroundColor: '#E8F5E9',
  padding: 10,
  borderRadius: 8,
  marginTop: 10,
  borderLeftWidth: 3,
  borderLeftColor: '#4CAF50',
},
autoFillInfoText: {
  fontSize: 12,
  color: '#2E7D32',
},
autoFillInfoHighlight: {
  fontWeight: '600',
},
inputWithIndicator: {
  position: 'relative',
},
autoFillIndicator: {
  position: 'absolute',
  top: -8,
  right: 10,
  backgroundColor: '#4CAF50',
  color: '#fff',
  fontSize: 10,
  paddingHorizontal: 6,
  paddingVertical: 2,
  borderRadius: 10,
  fontWeight: '600',
},
clearAllButton: {
  backgroundColor: '#f8f9fa',
  borderWidth: 1,
  borderColor: '#ddd',
  paddingVertical: 10,
  borderRadius: 8,
  alignItems: 'center',
  marginTop: 10,
},
clearAllButtonText: {
  color: '#666',
  fontSize: 14,
  fontWeight: '500',
},


  
});

