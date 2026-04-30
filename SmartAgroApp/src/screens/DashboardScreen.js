import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated as RNAnimated,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  withRepeat,
  interpolate,
} from 'react-native-reanimated';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {landAPI} from '../services/api';
import {fetchWeather} from '../services/weatherService';
import {ThemeContext} from '../contexts/ThemeContext';
import socketService from '../services/socket';
import WeatherCard from '../components/WeatherCard';
import LandInfoCard from '../components/LandInfoCard';
import AnimatedCard from '../components/AnimatedCard';
import ParticleBackground from '../components/ParticleBackground';
import AnimatedButton from '../components/AnimatedButton';
import AnimatedInputField from '../components/AnimatedInputField';
import {COLORS, FONTS, SPACING, RADIUS, SHADOWS} from '../utils/theme';

const DashboardScreen = ({navigation}) => {
  const { toggleTheme, isDarkMode, theme } = React.useContext(ThemeContext);
  
  const [surveyInput, setSurveyInput] = useState('');
  const [land, setLand] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [error, setError] = useState('');

  // Load cached data on mount
  useEffect(() => {
    const loadCachedData = async () => {
      try {
        const cachedLand = await AsyncStorage.getItem('cached_land');
        const cachedWeather = await AsyncStorage.getItem('cached_weather');
        if (cachedLand) setLand(JSON.parse(cachedLand));
        if (cachedWeather) setWeather(JSON.parse(cachedWeather));
      } catch (e) {
        console.log('Failed to load cached data');
      }
    };
    loadCachedData();
  }, []);

  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-20);
  const headerScale = useSharedValue(0.9);

  // Shake animation for error
  const shakeAnim = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    headerOpacity.value = withTiming(1, {duration: 800});
    headerTranslateY.value = withSpring(0, {damping: 15, stiffness: 120});
    headerScale.value = withSpring(1, {damping: 15, stiffness: 120});
  }, []);

  // Real-time synchronization using WebSocket and MongoDB Change Streams
  useEffect(() => {
    if (land && land.surveyNumber) {
      // Connect to the socket room/topic for lands
      socketService.subscribe('lands', async (data) => {
        // Fetch the updated land details instantly when Atlas is modified
        try {
          const res = await landAPI.getBySurvey(land.surveyNumber);
          if (res.success && res.data) {
            setLand(res.data);
          }
        } catch (err) {}
      });
    }
    return () => {
      socketService.unsubscribe('lands');
    };
  }, [land?.surveyNumber]);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [
      {translateY: headerTranslateY.value},
      {scale: headerScale.value}
    ],
  }));

  const shakeInput = () => {
    RNAnimated.sequence([
      RNAnimated.timing(shakeAnim, {toValue: 10, duration: 50, useNativeDriver: true}),
      RNAnimated.timing(shakeAnim, {toValue: -10, duration: 50, useNativeDriver: true}),
      RNAnimated.timing(shakeAnim, {toValue: 10, duration: 50, useNativeDriver: true}),
      RNAnimated.timing(shakeAnim, {toValue: 0, duration: 50, useNativeDriver: true}),
    ]).start();
  };

  const handleSearch = async () => {
    const trimmed = surveyInput.trim();
    if (!trimmed) {
      setError('Please enter a survey number');
      shakeInput();
      return;
    }
    setLoading(true);
    setError('');
    setLand(null);
    setWeather(null);

    try {
      const res = await landAPI.getBySurvey(trimmed);
      if (res.success && res.data) {
        setLand(res.data);
        await AsyncStorage.setItem('cached_land', JSON.stringify(res.data));
        
        setWeatherLoading(true);
        const weatherRes = await fetchWeather(res.data.lat, res.data.lng);
        if (weatherRes.success) {
          setWeather(weatherRes.data);
          await AsyncStorage.setItem('cached_weather', JSON.stringify(weatherRes.data));
        }
        setWeatherLoading(false);
      } else {
        setError('No record found for this survey number.');
        shakeInput();
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch land data.');
      shakeInput();
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToMap = () => {
    if (land) {
      navigation.navigate('Map', {
        latitude: land.lat,
        longitude: land.lng,
        ownerName: land.ownerName,
        surveyNumber: land.surveyNumber,
      });
    }
  };

  return (
    <ParticleBackground colors={theme.gradientColors}>

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>

            {/* Header */}
            <Animated.View style={[styles.header, headerStyle]}>
              <View style={[styles.headerTop, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View>
                  <Text style={[styles.greeting, { color: theme.text }]}>Smart Agro</Text>
                  <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Premium Management System</Text>
                </View>
                <View style={{flexDirection: 'row', gap: 10}}>
                  <TouchableOpacity onPress={toggleTheme} style={[styles.headerIcon, { backgroundColor: theme.cardBorder }]}>
                    <Icon name={isDarkMode ? "weather-sunny" : "weather-night"} size={28} color={COLORS.primaryLight} />
                  </TouchableOpacity>
                  <View style={[styles.headerIcon, { backgroundColor: theme.cardBorder }]}>
                    <Icon name="tractor" size={28} color={COLORS.primaryLight} />
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* Search Card */}
            <AnimatedCard index={0} style={styles.searchCard}>
              <View style={styles.searchHeader}>
                <Icon name="magnify" size={22} color={COLORS.primaryLight} />
                <Text style={[styles.searchTitle, { color: theme.text }]}>Land Survey Lookup</Text>
              </View>
              <Text style={[styles.searchSubtitle, { color: theme.textSecondary }]}>Enter survey number to fetch secure land & weather data</Text>

              <RNAnimated.View style={{transform: [{translateX: shakeAnim}]}}>
                <AnimatedInputField
                  placeholder="e.g. 105E"
                  value={surveyInput}
                  onChangeText={text => {
                    setSurveyInput(text);
                    if (error) setError('');
                  }}
                  error={error}
                  autoCapitalize="characters"
                />
              </RNAnimated.View>

              <AnimatedButton
                title={loading ? "Searching..." : "Search Database"}
                onPress={handleSearch}
                disabled={loading}
                icon={loading ? null : "database-search"}
              />
            </AnimatedCard>

            {/* Quick Stats Grid */}
            {!land && (
              <View style={styles.statsRow}>
                <QuickStat icon="sprout" label="Active Crops" value="12" index={1} theme={theme} />
                <QuickStat icon="account-group" label="Workers" value="45" index={2} theme={theme} />
                <QuickStat icon="cash-multiple" label="Revenue" value="+$4k" index={3} theme={theme} />
              </View>
            )}

            {/* Land Info */}
            {land && (
              <LandInfoCard
                land={land}
                onNavigateMap={handleNavigateToMap}
                index={1}
              />
            )}

            {/* Weather */}
            {weatherLoading && (
              <AnimatedCard index={2} style={styles.loadingCard}>
                <ActivityIndicator color={COLORS.primaryLight} size="large" />
                <Text style={[styles.loadingText, { color: COLORS.primaryLight }]}>Analyzing micro-climate data...</Text>
              </AnimatedCard>
            )}
            {weather && !weatherLoading && (
              <WeatherCard weather={weather} index={2} />
            )}

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ParticleBackground>
  );
};

const QuickStat = ({icon, label, value, index, theme}) => {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  useEffect(() => {
    // Breathing glow animation based on index
    glow.value = withDelay(
      index * 300,
      withRepeat(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      shadowOpacity: interpolate(glow.value, [0, 1], [0.1, 0.4]),
      shadowRadius: interpolate(glow.value, [0, 1], [4, 10]),
    };
  });

  return (
    <AnimatedCard index={index} style={{ flex: 1, margin: 0, marginVertical: 0 }}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(0.92, {damping: 15, stiffness: 200}); }}
        onPressOut={() => { scale.value = withSpring(1, {damping: 10, stiffness: 200}); }}
      >
        <Animated.View style={[
          styles.statCardPro, 
          { 
            backgroundColor: theme.glassBg, 
            borderColor: 'rgba(150, 255, 150, 0.2)'
          }, 
          animatedStyle
        ]}>
          <View style={[styles.statIconWrapper, { backgroundColor: 'rgba(99, 154, 103, 0.15)' }]}>
            <Icon name={icon} size={28} color={COLORS.primaryLight} style={{textShadowColor: COLORS.primaryLight, textShadowRadius: 8, textShadowOffset: {width:0, height:0}}} />
          </View>
          <Text style={[styles.statValuePro, { color: theme.text }]}>{value}</Text>
          <Text style={[styles.statLabelPro, { color: theme.textMuted }]}>{label}</Text>
        </Animated.View>
      </Pressable>
    </AnimatedCard>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  ambientLeaf: {
    position: 'absolute',
    top: -20,
    right: -40,
    zIndex: 0,
  },
  scroll: {
    padding: SPACING.base,
    paddingBottom: 100, // Space for floating bottom tabs
  },
  header: {
    marginBottom: SPACING.lg,
    zIndex: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    borderWidth: 1,
    ...SHADOWS.glass,
  },
  greeting: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.heavy,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    marginTop: 4,
    fontWeight: FONTS.weights.medium,
  },
  headerIcon: {
    borderRadius: RADIUS.full,
    padding: SPACING.md,
  },
  searchCard: {
    marginBottom: SPACING.lg,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  searchTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    marginLeft: 8,
  },
  searchSubtitle: {
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.lg,
  },
  input: {
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    fontSize: FONTS.sizes.base,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
  },
  inputError: {
    borderColor: COLORS.error,
    backgroundColor: 'rgba(211, 47, 47, 0.05)',
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.sm,
    fontWeight: FONTS.weights.medium,
  },
  searchButton: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
    ...SHADOWS.glass,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    fontWeight: FONTS.weights.bold,
    fontSize: FONTS.sizes.base,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  statCardPro: {
    alignItems: 'center',
    padding: SPACING.md,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    shadowColor: COLORS.primaryLight,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  statIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statValuePro: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  statLabelPro: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  loadingCard: {
    alignItems: 'center',
    padding: SPACING.xxl,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontWeight: FONTS.weights.medium,
  },
});

export default DashboardScreen;
