import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';

import DashboardScreen from '../screens/DashboardScreen';
import MapScreen from '../screens/MapScreen';
import WorkersScreen from '../screens/WorkersScreen';
import CropPlannerScreen from '../screens/CropPlannerScreen';
import ExpensesScreen from '../screens/ExpensesScreen';

import { COLORS, FONTS, RADIUS, SHADOWS } from '../utils/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const { width } = Dimensions.get('window');
const TAB_MARGIN = 20;
const TAB_BAR_WIDTH = width - TAB_MARGIN * 2;
const TAB_COUNT = 5;
const TAB_WIDTH = TAB_BAR_WIDTH / TAB_COUNT;

const TabIcon = ({ icon, label, focused }) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1.15 : 1, { damping: 10, stiffness: 200 });
    translateY.value = withSpring(focused ? -4 : 0, { damping: 10, stiffness: 200 });
  }, [focused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.tabIconContainer, animatedStyle]}>
      <Icon name={icon} size={24} color={focused ? '#FFFFFF' : '#889988'} />
      {focused && (
        <Animated.Text style={styles.tabLabelFocused} numberOfLines={1}>
          {label}
        </Animated.Text>
      )}
    </Animated.View>
  );
};

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const indicatorPosition = useSharedValue(0);

  useEffect(() => {
    indicatorPosition.value = withSpring(state.index * TAB_WIDTH, {
      damping: 16,
      stiffness: 200,
      mass: 0.8,
    });
  }, [state.index]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorPosition.value }],
  }));

  const icons = {
    Dashboard: 'view-dashboard',
    Map: 'map-marker-radius',
    Workers: 'account-hard-hat',
    Crops: 'sprout',
    Expenses: 'finance',
  };

  const labels = {
    Dashboard: 'Home',
    Map: 'Map',
    Workers: 'Crew',
    Crops: 'Crops',
    Expenses: 'Money',
  };

  return (
    <View style={styles.floatingTabBarContainer}>
      <View style={styles.glassBackground} />
      
      {/* Sliding Highlight Pill */}
      <Animated.View style={[styles.slidingIndicator, indicatorStyle]}>
        <View style={styles.slidingPill} />
      </Animated.View>

      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            style={styles.customTabItem}
            activeOpacity={1}
          >
            <TabIcon icon={icons[route.name]} label={labels[route.name]} focused={isFocused} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const MainTabs = () => (
  <Tab.Navigator
    tabBar={(props) => <CustomTabBar {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Map" component={MapScreen} />
    <Tab.Screen name="Workers" component={WorkersScreen} />
    <Tab.Screen name="Crops" component={CropPlannerScreen} />
    <Tab.Screen name="Expenses" component={ExpensesScreen} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  floatingTabBarContainer: {
    position: 'absolute',
    bottom: 24,
    left: TAB_MARGIN,
    right: TAB_MARGIN,
    height: 70,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
  },
  glassBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20, 35, 20, 0.95)',
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(150, 255, 150, 0.2)',
  },
  slidingIndicator: {
    position: 'absolute',
    width: TAB_WIDTH,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  slidingPill: {
    width: TAB_WIDTH * 0.75,
    height: 54,
    backgroundColor: 'rgba(99, 154, 103, 0.3)',
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(150, 255, 150, 0.4)',
  },
  customTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    zIndex: 2,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabelFocused: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default AppNavigator;
