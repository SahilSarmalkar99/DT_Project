import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const icons = [
  { name: 'home', label: 'Dashboard' },
  { name: 'food', label: 'RecipeGen' },
  { name: 'microphone', label: 'Micro' },
  { name: 'Analysis', label: 'Analysis' },
];

export default function CustomTabBar({ state, descriptors, navigation }) {
  return (
    <View style={styles.outerWrap}>
      <View style={styles.container}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const iconInfo = icons[index];
          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={descriptors[route.key].options.tabBarAccessibilityLabel}
              testID={descriptors[route.key].options.tabBarTestID}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={styles.tabBtn}
              activeOpacity={0.8}
            >
              <View style={[styles.iconCircle, isFocused && styles.iconCircleFocused]}>
                <Icon
                  name={iconInfo.name}
                  size={24}
                  color={isFocused ? '#fff' : '#BDBDBD'}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  container: {
    flexDirection: 'row',
    backgroundColor: '#232323',
    borderRadius: 32,
    height: 64,
    paddingHorizontal: 12,
    marginBottom: 16,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 270,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#393939',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconCircleFocused: {
    backgroundColor: '#FF6F3C',
    borderColor: '#FF6F3C',
  },
});
