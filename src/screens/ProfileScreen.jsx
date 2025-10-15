import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState({
    name: '',
    email: '',
    healthIssue: '',
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetch('http://10.0.2.2:5000/profile')
      .then(res => res.json())
      .then(data => setUser(data))
      .catch(err => console.error('Error fetching profile:', err));
  }, []);

  const handleSave = async () => {
    try {
      const res = await fetch('http://10.0.2.2:5000/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      if (res.ok) {
        Alert.alert('Profile Updated', 'Your changes were saved.');
        setEditing(false);
      } else {
        Alert.alert('Error', 'Could not update profile.');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Profile Info */}
      <View style={styles.profileSection}>
        <Image
          source={require("../../assets/images/image.png")}
          style={styles.avatar}
        />

        {editing ? (
          <>
            <TextInput
              style={styles.input}
              value={user.name}
              onChangeText={t => setUser({ ...user, name: t })}
              placeholder="Name"
              placeholderTextColor="#aaa"
            />
            <TextInput
              style={styles.input}
              value={user.email}
              onChangeText={t => setUser({ ...user, email: t })}
              placeholder="Email"
              placeholderTextColor="#aaa"
            />
            <TextInput
              style={styles.input}
              value={user.healthIssue}
              onChangeText={t => setUser({ ...user, healthIssue: t })}
              placeholder="Health Issue (or 'no')"
              placeholderTextColor="#aaa"
            />
            <TextInput
              style={styles.input}
              value={user.phone}
              onChangeText={t => setUser({ ...user, phone: t })}
              placeholder="Phone"
              placeholderTextColor="#aaa"
            />

            <TextInput
              style={styles.input}
              value={user.age}
              onChangeText={t => setUser({ ...user, age: t })}
              placeholder="Age"
              placeholderTextColor="#aaa"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Ionicons name="save-outline" size={20} color="#fff" />
              <Text style={styles.editText}>Save</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Text style={styles.health}>
              Health Issue: {user.healthIssue || 'None'}
            </Text>

            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => setEditing(true)}
            >
              <Ionicons name="create-outline" size={20} color="#fff" />
              <Text style={styles.editText}>Edit Profile</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  profileSection: { alignItems: 'center', marginVertical: 30 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#4CAF50',
    marginBottom: 15,
  },
  name: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  email: { color: '#aaa', fontSize: 14, marginBottom: 10 },
  health: { color: '#aaa', fontSize: 14, marginBottom: 20 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C63FF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  editText: { color: '#fff', fontSize: 16, marginLeft: 8 },
  input: {
    backgroundColor: '#1E1E1E',
    color: '#fff',
    width: '80%',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
});
