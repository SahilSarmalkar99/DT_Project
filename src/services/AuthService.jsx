import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// const API_URL = 'http://10.0.2.2:5000'; // use 10.0.2.2 for Android emulator
const API_URL = "https://papalonna-preevident-rubye.ngrok-free.dev";


export const register = async (userData) => {
  return await axios.post(`${API_URL}/register`, userData);
};

export const login = async (userData) => {
  try {
    const res = await axios.post(`${API_URL}/login`, userData);
    console.log("Login Response:", res.data);  // 👈 log backend response
    const token = res.data.token;
    await AsyncStorage.setItem("token", token);
    return res;
  } catch (err) {
    console.error("Login Error:", err.response?.data || err.message);
    throw err; // rethrow so UI can catch it
  }
};


export const getDashboard = async () => {
  const token = await AsyncStorage.getItem("token");
  return await axios.get(`${API_URL}/dashboard`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

