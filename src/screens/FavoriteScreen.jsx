import React from "react";
import { View, Text, StyleSheet,  ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function FavoriteScreen({ navigation }) {
  const favorites = [
    { id: 1, name: "Pizza", img: "https://via.placeholder.com/100" },
    { id: 2, name: "Burger", img: "https://via.placeholder.com/100" },
    { id: 3, name: "Pasta", img: "https://via.placeholder.com/100" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={24} color="#fff" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Favorites</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.list}>
        {favorites.map((item) => (
          <View key={item.id} style={styles.card}>
            <Image source={{ uri: item.img }} style={styles.img} />
            <Text style={styles.text}>{item.name}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#1E1E1E",
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  list: { padding: 20 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
  },
  img: { width: 50, height: 50, borderRadius: 8, marginRight: 10 },
  text: { color: "#fff", fontSize: 16 },
});
