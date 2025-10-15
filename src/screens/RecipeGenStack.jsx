// src/navigation/RecipeGenStack.jsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import RecipeGenerator from "../screens/RecipeGenerator";
import SmartPantry from "../screens/SmartPantry";
import FoodScanner from "../screens/FoodScanner";
import RecipeResultsScreen from "../screens/RecipeResultsScreen";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { SafeAreaView } from "react-native-safe-area-context";

const Stack = createNativeStackNavigator();
const Tab = createMaterialTopTabNavigator();

// Inner top tab for RecipeGen
function RecipeGenTabs() {
  return (
    <SafeAreaView style={{ flex: 1 , backgroundColor: "#121212" }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: { backgroundColor: "#121212" },
          tabBarActiveTintColor: "#6C63FF",
          tabBarInactiveTintColor: "#aaa",
          tabBarIndicatorStyle: { backgroundColor: "#6C63FF" },
        }}
      >
        <Tab.Screen name="Generator" component={RecipeGenerator} />
        <Tab.Screen name="FoodScanner" component={FoodScanner} />
        <Tab.Screen name="SmartPantry" component={SmartPantry} />
      </Tab.Navigator>
    </SafeAreaView>
  );
}

// Wrap the tabs + results screen in a stack
export default function RecipeGenStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RecipeGenTabs" component={RecipeGenTabs} />
      <Stack.Screen
        name="RecipeResultsScreen"
        component={RecipeResultsScreen}
      />
    </Stack.Navigator>
  );
}
