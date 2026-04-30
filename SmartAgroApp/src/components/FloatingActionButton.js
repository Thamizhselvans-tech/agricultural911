import React, {useState} from 'react';
import {StyleSheet, TouchableOpacity, Text, View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import {COLORS, SHADOWS, RADIUS, FONTS} from '../utils/theme';

const FloatingActionButton = ({onPress, icon = '+', color = COLORS.secondary}) => {
  const [open, setOpen] = useState(false);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  const fabStyle = useAnimatedStyle(() => {
    const rotate = interpolate(rotation.value, [0, 1], [0, 45], Extrapolate.CLAMP);
    return {
      transform: [
        {rotate: `${rotate}deg`},
        {scale: scale.value},
      ],
    };
  });

  const handlePress = () => {
    // Bounce animation
    scale.value = withSpring(0.85, {damping: 5, stiffness: 400}, () => {
      scale.value = withSpring(1, {damping: 8, stiffness: 300});
    });
    rotation.value = withSpring(open ? 0 : 1, {damping: 12, stiffness: 250});
    setOpen(!open);
    if (onPress) onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.fab, {backgroundColor: color}]}
      onPress={handlePress}
      activeOpacity={0.9}>
      <Animated.View style={fabStyle}>
        <Text style={styles.fabIcon}>{icon}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 110,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    ...SHADOWS.lg,
  },
  fabIcon: {
    fontSize: 28,
    color: COLORS.textDark,
    fontWeight: 'bold',
    lineHeight: 30,
  },
});

export default FloatingActionButton;
