// src/navigation/DashboardDrawer.js
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawer from '../components/CustomDrawer';

import MainTabs from './MainTabs'; // ✅ Tabs inside Drawer
import ProfileScreen from '../screens/ProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import NotificationScreen from '../screens/NotificationScreen';
import PaymentMethodScreen from '../screens/PaymentMethodScreen';
import FavoriteScreen from '../screens/FavoriteScreen';
import MoreScreen from '../screens/MoreScreen';
import LogoutScreen from '../screens/LogoutScreen';

const Drawer = createDrawerNavigator();

export default function DashboardDrawer() {
  return (
    <Drawer.Navigator
      initialRouteName="MainTabs"
      drawerContent={(props) => <CustomDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { backgroundColor: '#121212', width: 280 },
        drawerType: 'front', // ensures drawer overlays tabs
      }}
    >
      {/* Tabs (with floating CustomTabBar) */}
      <Drawer.Screen name="MainTabs" component={MainTabs} />

      {/* Drawer-only screens */}
      <Drawer.Screen name="ProfileScreen" component={ProfileScreen} />
      <Drawer.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Drawer.Screen name="Notification" component={NotificationScreen} />
      <Drawer.Screen name="PaymentMethod" component={PaymentMethodScreen} />
      <Drawer.Screen name="Favorite" component={FavoriteScreen} />
      <Drawer.Screen name="More" component={MoreScreen} />
      <Drawer.Screen name="Logout" component={LogoutScreen} />
    </Drawer.Navigator>
  );
}
