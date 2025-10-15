import React from "react";
import { View, Text, StyleSheet , TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function PaymentMethodScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={24} color="#fff" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Options */}
      <View style={styles.card}>
        <Ionicons name="card-outline" size={22} color="#4CAF50" />
        <Text style={styles.text}>Credit / Debit Card</Text>
      </View>
      <View style={styles.card}>
        <Ionicons name="wallet-outline" size={22} color="#4CAF50" />
        <Text style={styles.text}>UPI / Wallet</Text>
      </View>
      <View style={styles.card}>
        <Ionicons name="cash-outline" size={22} color="#4CAF50" />
        <Text style={styles.text}>Cash on Delivery</Text>
      </View>

      <TouchableOpacity style={styles.addBtn}>
        <Text style={styles.addText}>+ Add New Method</Text>
      </TouchableOpacity>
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
  text: { color: "#fff", marginLeft: 10 },
  addBtn: {
    marginTop: 20,
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  addText: { color: "#fff", fontWeight: "bold" },
});
