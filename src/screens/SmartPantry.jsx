import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// const BACKEND_URL = 'http://10.0.2.2:5000'; // Android Emulator
// const BACKEND_URL = "http://localhost:5000"; // iOS Simulator

const BACKEND_URL = "https://papalonna-preevident-rubye.ngrok-free.dev";

const SmartPantry = () => {
  const [pantry, setPantry] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', expires: '' });
  const [loadingRecipe, setLoadingRecipe] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const navigation = useNavigation();

  // Add new item
  const addItem = () => {
    if (!newItem.name.trim() || !newItem.expires) {
      Alert.alert('Error', 'Please enter item name and expiry date.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (newItem.expires < today) {
      Alert.alert('Invalid Date', 'Expiry date cannot be in the past.');
      return;
    }

    setPantry([
      ...pantry,
      {
        name: newItem.name.trim(),
        id: Date.now().toString(),
        added: today,
        expires: newItem.expires,
      },
    ]);
    setNewItem({ name: '', expires: '' });
  };

  const deleteItem = id => setPantry(pantry.filter(item => item.id !== id));

  const expiringSoon = pantry.filter(item => {
    const daysLeft = Math.ceil(
      (new Date(item.expires) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return daysLeft <= 2;
  });

  const fetchRecipeForExpiring = async () => {
    if (expiringSoon.length === 0) {
      Alert.alert('No Expiring Items', 'No items are expiring soon.');
      return;
    }

    setLoadingRecipe(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${BACKEND_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ingredients: expiringSoon.map(i => i.name) }),
      });

      if (!response.ok) throw new Error('Server error');
      const data = await response.json();

      setLoadingRecipe(false);
      navigation.navigate('RecipeResultsScreen', { recipes: data.recipes });
    } catch (err) {
      setLoadingRecipe(false);
      console.log('Fetch error in SmartPantry:', err);
      Alert.alert('Error', 'Failed to fetch recipes from backend.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>Smart Pantry</Text>

        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Enter pantry item"
            placeholderTextColor="#777"
            value={newItem.name}
            onChangeText={text => setNewItem({ ...newItem, name: text })}
          />
          <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateBtnText}>
              {newItem.expires ? newItem.expires : 'Select Expiry Date'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={newItem.expires ? new Date(newItem.expires) : new Date()}
              mode="date"
              minimumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  setNewItem({
                    ...newItem,
                    expires: selectedDate.toISOString().slice(0, 10),
                  });
                }
              }}
            />
          )}
          <TouchableOpacity style={styles.actionBtn} onPress={addItem}>
            <Text style={styles.actionBtnText}>Add Item</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📦 Pantry Items</Text>
          {pantry.length === 0 ? (
            <Text style={styles.cardText}>No items yet.</Text>
          ) : (
            <FlatList
              data={pantry}
              keyExtractor={item => item.id}
              renderItem={({ item }) => {
                const daysLeft = Math.ceil(
                  (new Date(item.expires) - new Date()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <View
                    style={[
                      styles.itemRow,
                      daysLeft <= 2 && { borderColor: '#FF4B5C', borderWidth: 1 },
                    ]}
                  >
                    <Text style={styles.itemText}>
                      {item.name} (Expires: {item.expires})
                      {daysLeft <= 2 && ' ⚠️ Expiring Soon'}
                    </Text>
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => deleteItem(item.id)}
                    >
                      <Text style={styles.deleteBtnText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          )}
        </View>

        {expiringSoon.length > 0 && (
          <TouchableOpacity
            style={[styles.actionBtn, { marginBottom: 20 }]}
            onPress={fetchRecipeForExpiring}
          >
            <Text style={styles.actionBtnText}>
              {loadingRecipe ? 'Fetching Recipes...' : 'Get Recipes for Expiring Items'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default SmartPantry;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  scrollContent: { padding: 20 },
  heading: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 6 },
  card: { backgroundColor: '#1E1E1E', borderRadius: 16, padding: 16, marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  cardText: { fontSize: 14, color: '#bbb' },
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
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#333',
  },
  itemText: { color: '#fff' },
  deleteBtn: {
    backgroundColor: '#FF4B5C',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  deleteBtnText: { color: '#fff', fontSize: 12 },
  dateBtn: {
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  dateBtnText: { color: '#fff' },
});
