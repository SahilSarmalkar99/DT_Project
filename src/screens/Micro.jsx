// AIChatbot.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigation } from "@react-navigation/native";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from "react-native-vector-icons/MaterialIcons";

export default function Micro() {
  const navigation = useNavigation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const flatListRef = useRef();

  useEffect(() => {
    setMessages([
      {
        id: '1',
        sender: 'bot',
        text: "Hi! 👋 I'm your nutrition assistant. How can I help you today?",
      },
    ]);
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { id: Date.now().toString(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) throw new Error('Missing token');

      // const baseURL =
        // Platform.OS === 'android'
        //   ? 'http://10.0.2.2:5000'
        //   : 'http://localhost:5000';
      const baseURL = "https://papalonna-preevident-rubye.ngrok-free.dev";

      const res = await fetch(`${baseURL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: userMsg.text }),
      });

      const data = await res.json();
      console.log('🔗 Server response:', data);

      const botMsg = {
        id: Date.now().toString() + '-bot',
        sender: 'bot',
        text: data.reply || '⚠️ No response from server',
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString() + '-err',
          sender: 'bot',
          text: '⚠️ Failed to connect to server',
        },
      ]);
    }
  };

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.msgBubble,
        item.sender === 'user' ? styles.userBubble : styles.botBubble,
      ]}
    >
      <Text style={styles.msgText}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Icon name="chevron-left" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.heading}>AI Chatbot</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {/* Chat messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          renderItem={renderMessage}
        />

        {/* Input area */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type your message..."
            placeholderTextColor="#aaa"
            onSubmitEditing={sendMessage}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Icon name="send" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#121212",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  backBtn: {
    marginRight: 8,
    backgroundColor: "#232323",
    padding: 6,
    borderRadius: 10,
  },
  heading: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  msgBubble: {
    padding: 12,
    borderRadius: 12,
    marginVertical: 6,
    maxWidth: "80%",
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#6C63FF",
  },
  botBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#2a2a2a",
  },
  msgText: {
    color: "#fff",
  },
  inputRow: {
    flexDirection: "row",
    backgroundColor: "#1f1f1f",
    padding: 10,
    alignItems: "center",
    marginBottom: "16%", // fixed from "16%"
  },
  input: {
    flex: 1,
    color: "#fff",
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
  },
  sendBtn: {
    marginLeft: 8,
    backgroundColor: "#6C63FF",
    padding: 12,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
});
