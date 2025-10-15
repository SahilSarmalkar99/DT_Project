// src/components/CustomDrawer.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function CustomDrawer(props) {
  const { navigation } = props;

  const go = (screen) => {
    navigation.closeDrawer();
    // small delay to let drawer close then navigate (optional)
    setTimeout(() => navigation.navigate(screen), 200);
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ backgroundColor: '#121212', flex: 1 }}
    >
      {/* <View style={styles.profileSection}> */}
        {/* <Image
          source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }}
          style={styles.avatar}
        /> */}
        <View>
          {/* <Text style={styles.name}>Rahul Yadav</Text> */}
          {/* <Text style={styles.name}></Text> */}
          {/* <Text style={styles.email}>rahul123@gmail.com</Text> */}
          {/* <Text style={styles.email}>rahul123@gmail.com</Text> */}
        {/* </View> */}
      </View>

      <View style={styles.menuWrapper}>
        <MenuItem label="Profile" icon="account-outline" onPress={() => go('ProfileScreen')} />
        <MenuItem label="Change Password" icon="lock-outline" onPress={() => go('ChangePassword')} />
        <MenuItem label="Notification" icon="bell-outline" onPress={() => go('Notification')} />
        <MenuItem label="Payment Method" icon="credit-card-outline" onPress={() => go('PaymentMethod')} />
        <MenuItem label="Favorite" icon="heart-outline" onPress={() => go('Favorite')} />
        <MenuItem label="More" icon="dots-horizontal" onPress={() => go('More')} />
      </View>

      <View style={styles.logoutWrapper}>
        <MenuItem label="Log Out" icon="logout" onPress={() => go('Logout')} />
      </View>
    </DrawerContentScrollView>
  );
}

const MenuItem = ({ label, icon, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.menuItem}>
    <Icon name={icon} size={22} color="#fff" style={styles.menuIcon} />
    <Text style={styles.menuText}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  profileSection: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    marginBottom: 10,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, marginRight: 12 },
  name: { color: '#fff', fontSize: 16, fontWeight: '700' },
  email: { color: '#bbb', fontSize: 13, marginTop: 2 },
  menuWrapper: { flex: 1, paddingHorizontal: 8 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomColor: '#2a2a2a',
    borderBottomWidth: 1,
    paddingHorizontal: 8,
  },
  menuIcon: { marginRight: 12 },
  menuText: { color: '#fff', fontSize: 15 },
  logoutWrapper: {
    borderTopColor: '#2a2a2a',
    borderTopWidth: 1,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
});
