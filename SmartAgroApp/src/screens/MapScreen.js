import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {WebView} from 'react-native-webview';
import {SafeAreaView} from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { ThemeContext } from '../contexts/ThemeContext';
import {COLORS, FONTS, SPACING, RADIUS, SHADOWS} from '../utils/theme';

const DEFAULT_LAT = 20.5937;
const DEFAULT_LNG = 78.9629;

const MapScreen = ({route}) => {
  const { theme } = React.useContext(ThemeContext);
  const styles = getStyles(theme);

  const params = route?.params || {};
  const latitude = params.latitude || DEFAULT_LAT;
  const longitude = params.longitude || DEFAULT_LNG;
  const ownerName = params.ownerName || 'India';
  const surveyNumber = params.surveyNumber || '';

  const [mapLoaded, setMapLoaded] = useState(false);
  const webviewRef = useRef(null);

  const headerOpacity = useSharedValue(0);
  const headerY = useSharedValue(-20);

  useEffect(() => {
    headerOpacity.value = withTiming(1, {duration: 600});
    headerY.value = withSpring(0, {damping: 18, stiffness: 150});
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{translateY: headerY.value}],
  }));

  // Build the Leaflet HTML page
  const buildLeafletHTML = (lat, lng, label) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Smart Agro Map</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0f1f0f; font-family: sans-serif; }
    #map { width: 100vw; height: 100vh; }
    .leaflet-popup-content-wrapper {
      background: #1a2e1a;
      color: #e8f5e8;
      border: 1px solid #2d4a2d;
      border-radius: 12px;
    }
    .leaflet-popup-content {
      color: #e8f5e8;
      font-size: 13px;
      line-height: 1.6;
    }
    .leaflet-popup-tip { background: #1a2e1a; }
    .popup-title { font-size: 15px; font-weight: bold; color: #4a9e4a; margin-bottom: 4px; }
    .popup-row { display: flex; gap: 6px; margin: 2px 0; }
    .popup-label { color: #6b8f6b; min-width: 60px; }
    .popup-value { color: #e8f5e8; }
    .custom-marker-icon {
      background: #2d6a2d;
      border: 3px solid #4a9e4a;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .attribution-control { display: none; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', {
      center: [${lat}, ${lng}],
      zoom: 18,
      zoomControl: true,
      attributionControl: false
    });

    // Google Satellite Hybrid tile layer for detailed Land Map
    L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      attribution: '© Google Satellite'
    }).addTo(map);

    // Custom marker icon
    var greenIcon = L.divIcon({
      html: '<div style="background:#2d6a2d;border:3px solid #4a9e4a;border-radius:50% 50% 50% 0;transform:rotate(-45deg);width:28px;height:28px;box-shadow:0 3px 10px rgba(0,0,0,0.4);"></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -30],
      className: ''
    });

    // Add marker
    var marker = L.marker([${lat}, ${lng}], {icon: greenIcon}).addTo(map);

    // Popup content
    marker.bindPopup(
      '<div class="popup-title">📍 ${label || 'Land Location'}</div>' +
      '<div class="popup-row"><span class="popup-label">Survey:</span><span class="popup-value">${surveyNumber || 'N/A'}</span></div>' +
      '<div class="popup-row"><span class="popup-label">Lat:</span><span class="popup-value">${lat.toFixed(6)}°</span></div>' +
      '<div class="popup-row"><span class="popup-label">Lng:</span><span class="popup-value">${lng.toFixed(6)}°</span></div>',
      { maxWidth: 220 }
    ).openPopup();

    // Draw 100m radius circle
    L.circle([${lat}, ${lng}], {
      color: '#4a9e4a',
      fillColor: '#2d6a2d',
      fillOpacity: 0.12,
      radius: 200,
      weight: 2,
      dashArray: '6, 4'
    }).addTo(map);

    // Scale control
    L.control.scale({ imperial: false }).addTo(map);

    // Notify React Native when map is ready
    window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({type: 'MAP_READY'}));
  </script>
</body>
</html>
  `.trim();

  const html = buildLeafletHTML(latitude, longitude, ownerName);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.header, headerStyle]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>🗺️ Field Map</Text>
          {surveyNumber ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Survey: {surveyNumber}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.coordsBar}>
          <Text style={styles.coordText}>
            📍 {latitude.toFixed(5)}°N, {longitude.toFixed(5)}°E
          </Text>
          {ownerName !== 'India' && (
            <Text style={styles.ownerText}>👤 {ownerName}</Text>
          )}
        </View>
      </Animated.View>

      <View style={styles.mapContainer}>
        {!mapLoaded && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator color={COLORS.primaryLight} size="large" />
            <Text style={styles.loadingText}>Loading OpenStreetMap...</Text>
          </View>
        )}
        <WebView
          key={`${surveyNumber}-${latitude}-${longitude}`}
          ref={webviewRef}
          originWhitelist={['*']}
          source={{html, baseUrl: 'https://unpkg.com'}}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={false}
          allowsInlineMediaPlayback={true}
          mixedContentMode="compatibility"
          onLoadEnd={() => setMapLoaded(true)}
          onMessage={event => {
            try {
              const data = JSON.parse(event.nativeEvent.data);
              if (data.type === 'MAP_READY') setMapLoaded(true);
            } catch {}
          }}
          onError={e => {
            Alert.alert('Map Error', 'Could not load map. Please check your internet connection.');
          }}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🌍 Powered by OpenStreetMap + Leaflet.js
        </Text>
      </View>
    </SafeAreaView>
  );
};

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.cardBorder,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    ...SHADOWS.sm,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: theme.text,
  },
  badge: {
    backgroundColor: 'rgba(45,106,45,0.3)',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: theme.primaryLight,
  },
  badgeText: {
    fontSize: FONTS.sizes.xs,
    color: theme.primaryLight,
    fontWeight: '600',
  },
  coordsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coordText: {
    fontSize: FONTS.sizes.sm,
    color: theme.textSecondary,
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Courier',
  },
  ownerText: {
    fontSize: FONTS.sizes.sm,
    color: theme.accent,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: theme.background,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  loadingText: {
    color: theme.textSecondary,
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.sm,
  },
  footer: {
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.cardBorder,
    padding: SPACING.sm,
    alignItems: 'center',
  },
  footerText: {
    fontSize: FONTS.sizes.xs,
    color: theme.textMuted,
  },
});

export default MapScreen;
