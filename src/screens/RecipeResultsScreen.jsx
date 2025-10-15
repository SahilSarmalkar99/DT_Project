import React, { useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';

const RecipeResultsScreen = ({ route, navigation }) => {
  const { recipes } = route.params || {};
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const BASE_URL = "https://papalonna-preevident-rubye.ngrok-free.dev";
  // const BASE_URL = "http://10.0.2.2:5000";


  const handleCook = async (recipe) => {
  try {
    const token = await AsyncStorage.getItem("token");

    const response = await fetch(`${BASE_URL}/save_recipe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Meal",
        title: recipe.title,
        kcal: recipe.kcal || 300,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.log("Save recipe failed:", text);
      throw new Error("Failed to save recipe");
    }

    const data = await response.json();
    console.log("Cooked recipe, updated dashboard:", data);

    // Navigate back to Dashboard
    navigation.navigate("Dashboard");

  } catch (err) {
    console.error("Error saving recipe:", err);
  }
};

  if (!recipes || recipes.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.noData}>No recipes found</Text>
      </SafeAreaView>
    );
  }

  if (selectedRecipe) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>{selectedRecipe.title}</Text>

          <Text style={styles.subheading}>Ingredients:</Text>
          {selectedRecipe.ingredients.map((ing, i) => (
            <Text key={i} style={styles.text}>• {ing}</Text>
          ))}

          <Text style={styles.subheading}>Directions:</Text>
          <Text style={styles.text}>{selectedRecipe.directions}</Text>

          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
            <TouchableOpacity style={styles.btnBack} onPress={() => setSelectedRecipe(null)}>
              <Text style={styles.btnText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnCook} onPress={() => handleCook(selectedRecipe)}>
              <Text style={styles.btnText}>Cook</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Generated Recipes</Text>
      <FlatList
        data={recipes}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setSelectedRecipe(item)}>
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.text}>Tap to view details</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

export default RecipeResultsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212", padding: 16 },
  heading: { fontSize: 22, fontWeight: "bold", marginBottom: 12, color: "#fff" },
  noData: { fontSize: 18, color: "#bbb", textAlign: "center" },
  card: { backgroundColor: "#1E1E2E", padding: 15, marginBottom: 12, borderRadius: 12 },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 6, color: "#6C63FF" },
  subheading: { fontSize: 16, marginTop: 8, fontWeight: "600", color: "#fff" },
  text: { fontSize: 14, color: "#ddd" },
  btnCook: { backgroundColor: "#6C63FF", padding: 10, borderRadius: 8 },
  btnBack: { backgroundColor: "#444", padding: 10, borderRadius: 8 },
  btnText: { color: "#fff", fontWeight: "bold" },
});
