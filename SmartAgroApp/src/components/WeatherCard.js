import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import AnimatedCard from './AnimatedCard';
import {COLORS, FONTS, SPACING, RADIUS} from '../utils/theme';
import { ThemeContext } from '../contexts/ThemeContext';
import {getWeatherEmoji, getFarmingAdvice} from '../services/weatherService';

const WeatherCard = ({weather, index = 0}) => {
  const { theme } = React.useContext(ThemeContext);
  if (!weather) return null;

  const {location, current} = weather;
  const emoji = getWeatherEmoji(current.condition.code);
  const advice = getFarmingAdvice(current);

  return (
    <AnimatedCard index={index} style={[styles.weatherCard, { backgroundColor: theme.glassBg, borderColor: 'transparent' }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.location}>{location.name}, {location.region}</Text>
          <Text style={styles.country}>{location.country}</Text>
        </View>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>

      <View style={styles.mainRow}>
        <View style={styles.tempBlock}>
          <Text style={styles.temp}>{current.temp_c}°C</Text>
          <Text style={styles.feelsLike}>Feels like {current.feelslike_c}°C</Text>
        </View>
        <View style={styles.conditionBlock}>
          <Text style={styles.conditionText}>{current.condition.text}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatItem label="Humidity" value={`${current.humidity}%`} icon="💧" />
        <StatItem label="Wind" value={`${current.wind_kph} km/h`} icon="💨" />
        <StatItem label="UV Index" value={current.uv} icon="☀️" />
        <StatItem label="Visibility" value={`${current.vis_km}km`} icon="👁️" />
      </View>

      <View style={styles.adviceContainer}>
        <Text style={styles.adviceTitle}>🌾 Farming Advisory</Text>
        {advice.map((tip, i) => (
          <Text key={i} style={styles.adviceText}>{tip}</Text>
        ))}
      </View>
    </AnimatedCard>
  );
};

const StatItem = ({label, value, icon}) => (
  <View style={styles.statItem}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  weatherCard: {
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  location: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  country: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  emoji: {
    fontSize: 40,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  tempBlock: {flex: 1},
  temp: {
    fontSize: FONTS.sizes.huge,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  feelsLike: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  conditionBlock: {
    flex: 1,
    alignItems: 'flex-end',
  },
  conditionText: {
    fontSize: FONTS.sizes.base,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statItem: {alignItems: 'center', flex: 1},
  statIcon: {fontSize: 18},
  statValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 2,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  adviceContainer: {
    backgroundColor: 'rgba(226, 125, 96, 0.1)',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  adviceTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.accent,
    marginBottom: SPACING.xs,
  },
  adviceText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});

export default WeatherCard;
