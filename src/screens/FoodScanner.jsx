import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActionSheetIOS,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FoodScanner = () => {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);

  const handleImageUpload = async (img) => {
    setImage(img.uri);
    const token = await AsyncStorage.getItem('token');
    const formData = new FormData();
    formData.append('image', {
      uri: img.uri,
      name: 'food.jpg',
      type: 'image/jpeg',
    });

    try {
      const res = await axios.post(
          // 'http://10.0.2.2:5000/classify_food',
        'https://papalonna-preevident-rubye.ngrok-free.dev/classify_food',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(res.data);
      Alert.alert('Food Logged ✅', res.data.message);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to classify food');
    }
  };

  const openCamera = () => {
    launchCamera(
      {
        mediaType: 'photo',
        cameraType: 'back',
        quality: 0.7,
        saveToPhotos: true,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.log('Camera Error:', response.errorMessage);
        } else if (response.assets?.length > 0) {
          handleImageUpload(response.assets[0]);
        }
      }
    );
  };

  const openGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.log('Gallery Error:', response.errorMessage);
        } else if (response.assets?.length > 0) {
          handleImageUpload(response.assets[0]);
        }
      }
    );
  };

  const chooseOption = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Camera', 'Gallery'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) openCamera();
          else if (buttonIndex === 2) openGallery();
        }
      );
    } else {
      Alert.alert('Select Option', 'Choose image source', [
        { text: 'Camera', onPress: openCamera },
        { text: 'Gallery', onPress: openGallery },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>Food Scanner</Text>
        <Text style={styles.subHeading}>
          Scan food to get instant nutrition details.
        </Text>

        <View style={styles.card}>
          <TouchableOpacity style={styles.actionBtn} onPress={chooseOption}>
            <Text style={styles.actionBtnText}>Upload / Scan Food</Text>
          </TouchableOpacity>

          {image && (
            <View style={styles.previewBox}>
              <Image source={{ uri: image }} style={styles.preview} />
              <Text style={styles.cardText}>Image ready for analysis</Text>
            </View>
          )}

          {result && (
            <View style={{ marginTop: 16 }}>
              <Text style={{ color: '#fff', fontSize: 16 }}>
                🍽 Dish: {result.dish}
              </Text>
              <Text style={{ color: '#fff', fontSize: 16 }}>
                🔥 Calories: {result.kcal}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default FoodScanner;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  scrollContent: { padding: 20 },
  heading: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 6 },
  subHeading: { fontSize: 14, color: '#aaa', marginBottom: 20 },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  cardText: { fontSize: 14, color: '#bbb', marginTop: 10 },
  actionBtn: {
    backgroundColor: '#6C63FF',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontWeight: 'bold' },
  previewBox: { marginTop: 16, alignItems: 'center' },
  preview: { width: 200, height: 200, borderRadius: 12 },
});
