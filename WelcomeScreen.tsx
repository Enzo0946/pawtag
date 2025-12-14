import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Swiper from 'react-native-swiper';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

type WelcomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

type Props = {
  navigation: WelcomeScreenNavigationProp;
};

const { width } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      {/* Logo */}
      <Image 
        source={require('../../assets/logo2.png')} 
        style={styles.logo} 
      />

      {/* Carousel */}
      <View style={styles.carouselContainer}>
        <Swiper 
          autoplay 
          autoplayTimeout={3}
          showsPagination={true}
          dotColor="#ccc"
          activeDotColor="#008000"
        >
          <Image source={require('../../assets/dogncat.png')} style={styles.petImage} />
          <Image source={require('../../assets/dogncat2.jpg')} style={styles.petImage} />
          <Image source={require('../../assets/dogncat3.jpg')} style={styles.petImage} />
        </Swiper>
      </View>

      {/* Text */}
      <Text style={styles.title}>
        Adopt <Text style={styles.highlight}>new</Text> Pet here
      </Text>
      <Text style={styles.subtitle}>Be the new owner of the cute pet</Text>

      {/* Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('SignIn')}
      >
        <Text style={styles.buttonText}>Get Started →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fff6',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  carouselContainer: {
    height: 250,
    width: width * 0.8,
    marginBottom: 30,
  },
  petImage: {
    width: '100%',
    height: 250,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#008000',
  },
  highlight: {
    color: '#ffb800',
  },
  subtitle: {
    fontSize: 16,
    color: '#008000',
    textAlign: 'center',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#008000',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
