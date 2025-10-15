import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import RecipeGenerator from './RecipeGenerator';
import FoodScanner from './FoodScanner';
import SmartPantry from './SmartPantry';


const RecipeGen = () => {
  const [activeTab, setActiveTab] = useState("Recipe Generator");

  const tabs = ["Recipe Generator", "Food Scanner", "Smart Pantry"];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Title */}
        <Text style={styles.heading}>Recipe Center</Text>
        <Text style={styles.subHeading}>Plan meals, scan food, manage pantry</Text>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabButton, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Section Content */}
        <View style={styles.card}>
          {activeTab === "Recipe Generator" && <RecipeGenerator />}
          {activeTab === "Food Scanner" && <FoodScanner />}
          {activeTab === "Smart Pantry" && <SmartPantry />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RecipeGen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212", 
  },
  scrollContent: {
    padding: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 6,
  },
  subHeading: {
    fontSize: 14,
    color: "#aaa",
    marginBottom: 20,
  },
  tabRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 6,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#6C63FF",
  },
  tabText: {
    color: "#aaa",
    fontSize: 13,
    fontWeight: "600",
  },
  activeTabText: {
    color: "#fff",
  },
  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    marginBottom: 20,
  },
});
