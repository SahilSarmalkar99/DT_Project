// src/navigation/MainTabs.js
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CustomTabBar from '../components/CustomTabBar';

import Dashbord from '../screens/Dashbord';
import RecipeGenStack from '../screens/RecipeGenStack';
import Micro from '../screens/Micro';
import Profile from '../screens/Profile';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Dashboard" component={Dashbord} />
      <Tab.Screen name="RecipeGen" component={RecipeGenStack} />
      <Tab.Screen name="Micro" component={Micro} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}
