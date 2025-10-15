import React from "react";
import { View, Text, StyleSheet,  TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function MoreScreen({ navigation }) {
  const options = ["About Us", "Terms & Conditions", "Privacy Policy", "Help & Support", "Logout"];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={24} color="#fff" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>More</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Options */}
      {options.map((opt, i) => (
        <TouchableOpacity key={i} style={styles.card}>
          <Ionicons name="chevron-forward-outline" size={20} color="#4CAF50" />
          <Text style={styles.text}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212", padding: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
  },
  text: { color: "#fff", marginLeft: 10, fontSize: 16 },
});
