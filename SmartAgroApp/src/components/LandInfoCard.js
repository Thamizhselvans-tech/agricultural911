import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AnimatedCard from './AnimatedCard';
import {COLORS, FONTS, SPACING, RADIUS} from '../utils/theme';
import { ThemeContext } from '../contexts/ThemeContext';

const LandInfoCard = ({land, onNavigateMap, index = 0}) => {
  const { theme } = React.useContext(ThemeContext);
  if (!land) return null;

  return (
    <AnimatedCard index={index} style={[styles.landCard, { backgroundColor: theme.glassBg, borderColor: 'transparent' }]}>
      <View style={styles.headerRow}>
        <View style={styles.surveyBadge}>
          <Text style={[styles.surveyLabel, { color: theme.textMuted }]}>Survey No.</Text>
          <Text style={styles.surveyNumber}>{land.surveyNumber}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Icon name="check-decagram" size={16} color={COLORS.primaryLight} />
          <Text style={[styles.statusText, { color: COLORS.primaryLight }]}> Verified</Text>
        </View>
      </View>

      <Text style={[styles.ownerName, { color: theme.text }]}>{land.ownerName}</Text>

      <View style={styles.infoGrid}>
        <InfoRow icon="map-marker-radius" label="Location" value={`${land.lat?.toFixed(4)}°, ${land.lng?.toFixed(4)}°`} theme={theme} />
        {land.village ? <InfoRow icon="home-group" label="Village" value={land.village} theme={theme} /> : null}
        {land.district ? <InfoRow icon="map" label="District" value={land.district} theme={theme} /> : null}
        {land.area ? <InfoRow icon="texture-box" label="Area" value={`${land.area} ${land.areaUnit || 'acres'}`} theme={theme} /> : null}
        {land.soilType ? <InfoRow icon="sprout" label="Soil Type" value={land.soilType} theme={theme} /> : null}
      </View>

      {onNavigateMap && (
        <TouchableOpacity style={styles.mapButton} onPress={onNavigateMap}>
          <Icon name="map-search" size={22} color={'#ffffff'} style={{marginRight: 8}} />
          <Text style={styles.mapButtonText}>View on Map</Text>
        </TouchableOpacity>
      )}
    </AnimatedCard>
  );
};

const InfoRow = ({icon, label, value, theme}) => (
  <View style={styles.infoRow}>
    <View style={[styles.infoIconBg, { backgroundColor: 'rgba(99, 154, 103, 0.15)' }]}>
      <Icon name={icon} size={18} color={COLORS.primaryLight} style={styles.infoIcon} />
    </View>
    <Text style={[styles.infoLabel, { color: theme.textMuted }]}>{label}:</Text>
    <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  landCard: {
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  surveyBadge: {
    backgroundColor: 'rgba(99, 154, 103, 0.15)',
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(99, 154, 103, 0.3)',
  },
  surveyLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  surveyNumber: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.primaryLight,
    marginTop: 2,
    letterSpacing: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 154, 103, 0.1)',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(99, 154, 103, 0.2)',
  },
  statusText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
  },
  ownerName: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: SPACING.lg,
    letterSpacing: 0.5,
  },
  infoGrid: {
    gap: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
  },
  infoIconBg: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  infoIcon: {
    textAlign: 'center',
  },
  infoLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    width: 80,
  },
  infoValue: {
    fontSize: FONTS.sizes.sm,
    flex: 1,
    fontWeight: 'bold',
  },
  mapButton: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  mapButtonText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: FONTS.sizes.lg,
    letterSpacing: 0.5,
  },
});

export default LandInfoCard;
