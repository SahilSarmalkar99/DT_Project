import React, { useState, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Svg, { Circle, G } from 'react-native-svg';
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isToday,
} from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';

export default function Dashboard() {
  const navigation = useNavigation();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // const fetchDashboard = async () => {
  //   try {
  //     const response = await fetch('http://10.0.2.2:5000/dashboard');
  //     const data = await response.json();
  //     setDashboardData(data);
  //   } catch (error) {
  //     console.error('Error fetching dashboard:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // const API_URL = 'http://10.0.2.2:5000';
  const API_URL = "https://papalonna-preevident-rubye.ngrok-free.dev";

  const fetchDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      setDashboardData(data); // ✅ update dashboardData directly
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false); // ✅ stop loading
    }
  };

  // Fetch every time screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, []),
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </SafeAreaView>
    );
  }

  if (!dashboardData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: '#fff' }}>Error loading dashboard data</Text>
      </SafeAreaView>
    );
  }

  // Extract data

  const calories = dashboardData?.activity?.kcal ?? 0;
  const caloriesGoal = dashboardData?.caloriesBudget?.kcal ?? 2000;
  const caloriesProgress =
    caloriesGoal > 0 ? Math.min(calories / caloriesGoal, 1) : 0;

  const carbs = dashboardData?.dailyRecap?.[0]?.grams ?? 0;
  const carbsGoal = 200;
  const protein = dashboardData?.dailyRecap?.[1]?.grams ?? 0;
  const proteinGoal = 120;

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date()),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#121212' }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 90 }}
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingLeft}>
            {/* 👇 Wrap Avatar in Touchable */}
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Image
                source={
                  require("../../assets/images/image.png")
                }
                style={styles.avatar}
              />
            </TouchableOpacity>
            <Text style={styles.greetingText}>Hello, {dashboardData.user}</Text>
          </View>
          <View style={styles.greetingRight}>
            <Icon
              name="bell-outline"
              size={22}
              color="#fff"
              style={styles.iconBtn}
            />
            <Icon
              name="crown-outline"
              size={22}
              color="#fff"
              style={styles.iconBtn}
            />
          </View>
        </View>
        Calories
        <Text style={styles.sectionTitle}>Count Your Daily Calories</Text>
        <View style={styles.caloriesCard}>
          <Text style={styles.caloriesLabel}>Calories</Text>
          <View style={styles.caloriesCircleWrap}>
            <Svg height="140" width="140" viewBox="0 0 200 200">
              <G rotation="-90" origin="100,100">
                <Circle
                  cx="100"
                  cy="100"
                  r="80"
                  stroke="#EDE7F6"
                  strokeWidth="14"
                  fill="none"
                />
                <Circle
                  cx="100"
                  cy="100"
                  r="80"
                  stroke="#6C63FF"
                  strokeWidth="14"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 80}
                  strokeDashoffset={2 * Math.PI * 80 * (1 - caloriesProgress)}
                  strokeLinecap="round"
                />
              </G>
            </Svg>
            <View style={styles.caloriesTextWrap}>
              <Text style={styles.caloriesValue}>{calories}</Text>
              <Text style={styles.caloriesLeft}>kcal</Text>
            </View>
          </View>
          <View style={[styles.caloriesScaleRow, { justifyContent: 'center' }]}>
            <Text style={styles.caloriesScale}>{caloriesGoal} kcal</Text>
          </View>
        </View>
        {/* Health Issues & Tips */}
        {dashboardData?.healthIssue &&
          dashboardData.healthIssue.toLowerCase() !== 'no' && (
            <View style={[styles.macroCard, { backgroundColor: '#FFCDD2' }]}>
              <View style={styles.macroIconCircle}>
                <Icon name="alert-circle-outline" size={22} color="#D32F2F" />
              </View>
              <Text style={styles.macroLabel}>Health Issue</Text>
              <Text style={{ color: '#232323', fontSize: 14, marginBottom: 8 }}>
                {dashboardData.healthIssue}
              </Text>
              <Text
                style={{ color: '#232323', fontSize: 16, fontWeight: '600' }}
              >
                Tips:{' '}
                {dashboardData.healthTips || 'Consult a doctor for advice.'}
              </Text>
            </View>
          )}
        {/* Calendar */}
        <Text style={styles.sectionTitle}>Calendar</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {daysInMonth.map(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const completedDays = dashboardData.completedDays || []; // ✅ safe fallback
            const isGoalDone = completedDays.includes(dayStr);
            return (
              <View
                key={dayStr}
                style={{
                  width: 32,
                  height: 32,
                  margin: 2,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isGoalDone ? 'green' : '#333',
                  borderWidth: isToday(day) ? 2 : 0,
                  borderColor: '#6C63FF',
                }}
              >
                <Text style={{ color: '#fff' }}>{format(day, 'd')}</Text>
              </View>
            );
          })}
        </View>
        {/* Diet Plan */}
        <Text style={styles.sectionTitle}>Diet Plan</Text>
        <View style={styles.dietPlanCard}>
          <Text style={styles.dietPlanText}>
            Your personalized diet plan will appear here.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  greetingLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, marginRight: 8 },
  greetingText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  greetingRight: { flexDirection: 'row' },
  iconBtn: { marginLeft: 12 },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  caloriesCard: {
    backgroundColor: '#E1CFF7',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    marginBottom: 22,
  },
  caloriesLabel: {
    color: '#232323',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 8,
  },
  caloriesCircleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  caloriesTextWrap: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  caloriesValue: { color: '#232323', fontSize: 32, fontWeight: 'bold' },
  caloriesLeft: {
    color: '#232323',
    fontSize: 15,
    marginTop: 2,
    fontWeight: '900',
  },
  caloriesScaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 120,
    marginTop: 4,
  },
  caloriesScale: {
    color: '#232323',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
    gap: 8,
  },
  macroCard: { flex: 1, borderRadius: 24, padding: 20, minHeight: 140 },
  macroIconCircle: {
    backgroundColor: 'rgba(0,0,0,0.07)',
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 18,
    right: 18,
  },
  macroLabel: {
    color: '#232323',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 36,
    marginBottom: 10,
  },
  macroBarWrap: {
    width: '100%',
    height: 5,
    borderRadius: 4,
    backgroundColor: '#ddd',
    marginBottom: 8,
  },
  macroBar: { height: 5, borderRadius: 4 },
  macroBarLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  macroBarLabel: { color: '#232323', fontSize: 14, fontWeight: '500' },
  dietPlanCard: {
    backgroundColor: '#232323',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    marginBottom: 32,
  },
  dietPlanText: { color: '#BDBDBD', fontSize: 16, textAlign: 'center' },
});
