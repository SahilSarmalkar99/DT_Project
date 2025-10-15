import React, { useState } from 'react';
import { Picker } from '@react-native-picker/picker';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { register } from '../services/AuthService';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    name: '',
    password: '',
    refer: '',
    reason: '',
    health: '',
    gender: '',
  });

  const handleRegister = async () => {
    try {
      await register(form); // send to backend
      Alert.alert('Success', 'User registered');
      navigation.navigate('Login');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#aaa"
        onChangeText={val => setForm({ ...form, name: val })}
        value={form.name}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#aaa"
        secureTextEntry
        onChangeText={val => setForm({ ...form, password: val })}
        value={form.password}
      />
      {/* Refer Source Dropdown */}
      <View style={styles.input}>
        <Picker
          selectedValue={form.refer}
          dropdownIconColor="#fff"
          style={{ color: '#fff' }}
          onValueChange={val => setForm({ ...form, refer: val })}
        >
          <Picker.Item label="Select Refer Source" value="" />
          <Picker.Item label="Friend" value="friend" />
          <Picker.Item label="Doctor" value="doctor" />
          <Picker.Item label="Social Media" value="social" />
          <Picker.Item label="Other" value="other" />
        </Picker>
      </View>

      {/* Reason for Using Dropdown */}
      <View style={styles.input}>
        <Picker
          selectedValue={form.reason}
          dropdownIconColor="#fff"
          style={{ color: '#fff' }}
          onValueChange={val => setForm({ ...form, reason: val })}
        >
          <Picker.Item label="Select Reason" value="" />
          <Picker.Item label="Track Nutrition" value="track" />
          <Picker.Item label="Lose Weight" value="lose" />
          <Picker.Item label="Gain Muscle" value="gain" />
          <Picker.Item label="Healthy Lifestyle" value="health" />
        </Picker>
      </View>

      {/* Gender Dropdown */}
      <View style={styles.input}>
        <Picker
          selectedValue={form.gender}
          dropdownIconColor="#fff"
          style={{ color: '#fff' }}
          onValueChange={val => setForm({ ...form, gender: val })}
        >
          <Picker.Item label="Select Gender" value="" />
          <Picker.Item label="Male" value="male" />
          <Picker.Item label="Female" value="female" />
          <Picker.Item label="Other" value="other" />
        </Picker>
      </View>
      
      <TextInput
        style={styles.input}
        placeholder="Medical issue"
        placeholderTextColor="#aaa"
        onChangeText={val => setForm({ ...form, health: val })}
        value={form.health}
      />

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1E1E1E',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  link: { color: '#4CAF50', marginTop: 15, textAlign: 'center' },
});
