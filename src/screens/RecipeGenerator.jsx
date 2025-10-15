import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';


// const BACKEND_URL = 'http://10.0.2.2:5000'; // Android Emulator
// const BACKEND_URL = "http://localhost:5000"; // iOS Simulator
// const BACKEND_URL = "http://192.168.1.100:5000"; // Physical device
const BACKEND_URL = "https://papalonna-preevident-rubye.ngrok-free.dev";

const RecipeGenerator = () => {
  const [ingredients, setIngredients] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  //   const handleGenerate = async () => {
  //     if (!ingredients.trim()) {
  //       Alert.alert("Error", "Please enter at least one ingredient");
  //       return;
  //     }
  //     setLoading(true);
  //     try {
  //       const response = await fetch(`${BACKEND_URL}/predict`, {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({ ingredients: ingredients.split(",").map(i => i.trim()) }),
  //       });
  //       const data = await response.json();
  //       setLoading(false);
  //       navigation.navigate("RecipeResultsScreen", { recipes: data.recipes });
  //     } catch (err) {
  //       console.error(err);
  //       setLoading(false);
  //       Alert.alert("Error", "Failed to generate recipe");
  //     }
  //   };

  const handleGenerate = async () => {
  if (!ingredients.trim()) {
    Alert.alert('Error', 'Please enter at least one ingredient');
    return;
  }
  setLoading(true);
  try {
    const token = await AsyncStorage.getItem("token");

    const response = await fetch(`${BACKEND_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,  // important
      },
      body: JSON.stringify({
        ingredients: ingredients.split(',').map(i => i.trim()),
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.log('Response error:', text);
      throw new Error('Server returned non-OK status');
    }

    const data = await response.json();
    setLoading(false);
    navigation.navigate("RecipeResultsScreen", { recipes: data.recipes });
  } catch (err) {
    setLoading(false);
    console.log('Fetch error in RecipeGenerator:', err);
    Alert.alert('Error', 'Failed to generate recipe');
  }
};


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>AI Recipe Generator</Text>
        <Text style={styles.subHeading}>
          Get personalized recipes with your ingredients.
        </Text>

        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Enter ingredients (comma separated)"
            placeholderTextColor="#777"
            value={ingredients}
            onChangeText={setIngredients}
          />
          <TouchableOpacity style={styles.actionBtn} onPress={handleGenerate}>
            <Text style={styles.actionBtnText}>
              {loading ? 'Generating...' : 'Generate Recipe'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RecipeGenerator;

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
  input: {
    backgroundColor: '#222',
    borderRadius: 8,
    padding: 10,
    color: '#fff',
    marginBottom: 10,
  },
  actionBtn: {
    backgroundColor: '#6C63FF',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontWeight: 'bold' },
});
