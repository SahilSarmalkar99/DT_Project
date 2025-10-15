import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

export default function HowItWorksScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>How It Works</Text>

      {/* Recipe Generator */}
      <View style={styles.cardGreen}>
        <Text style={styles.cardTitle}>1. Food Recipe Generator</Text>
        <Text style={styles.cardText}>
          Enter the food items you already have. Our AI will instantly generate
          a list of creative, healthy recipes you can cook. Once you pick a
          recipe, the system calculates its calories and automatically updates
          your dashboard.
        </Text>
      </View>

      {/* Smart Pantry */}
      <View style={styles.cardYellow}>
        <Text style={styles.cardTitle}>2. Smart Pantry</Text>
        <Text style={styles.cardText}>
          Store your groceries with their expiry dates. The system keeps track
          and alerts you when items are about to expire. It then suggests
          recipes that use those items, helping you reduce waste and save money.
        </Text>
      </View>

      {/* AI Food Scanner */}
      <View style={styles.cardBlue}>
        <Text style={styles.cardTitle}>3. AI Food Scanner</Text>
        <Text style={styles.cardText}>
          Simply upload a photo of your food. The AI scans it, identifies the
          dish, estimates the calories, and adds it directly to your dashboard
          for real-time nutrition tracking.
        </Text>
      </View>

      {/* Closing Note */}
      <View style={styles.cardNote}>
        <Text style={styles.cardText}>
          🚀 Together, these tools make meal planning smart, reduce waste, and
          keep your nutrition on track—all in one place!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  cardGreen: {
    backgroundColor: "#2ecc71",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  cardYellow: {
    backgroundColor: "#f9e65d",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  cardBlue: {
    backgroundColor: "#87CEEB",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  cardNote: {
    backgroundColor: "#f19e2aff",
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: "#000",
    lineHeight: 20,
  },
});
