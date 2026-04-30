import React, {useEffect} from 'react';
import {StyleSheet, View, Pressable} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { ThemeContext } from '../contexts/ThemeContext';
import {COLORS, SHADOWS, RADIUS, SPACING} from '../utils/theme';

const AnimatedCard = ({
  children,
  style,
  onPress,
  delay = 0,
  index = 0,
}) => {
  const { theme } = React.useContext(ThemeContext);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(40);
  const rotateX = useSharedValue('0deg');
  const rotateY = useSharedValue('0deg');
  const floatAnim = useSharedValue(0);

  useEffect(() => {
    const totalDelay = index * delay;
    opacity.value = withDelay(totalDelay, withTiming(1, {duration: 600}));
    translateY.value = withDelay(totalDelay, withSpring(0, {damping: 15, stiffness: 100}));
    
    // Continuous floating effect
    floatAnim.value = withDelay(
      totalDelay,
      withRepeat(
        withTiming(-5, {duration: 2000, easing: Easing.inOut(Easing.ease)}),
        -1,
        true
      )
    );
  }, [index, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      {perspective: 1000},
      {translateY: translateY.value},
      {translateY: floatAnim.value},
      {scale: scale.value},
      {rotateX: rotateX.value},
      {rotateY: rotateY.value}
    ],
  }));

  const handlePressIn = (e) => {
    if (onPress) {
      scale.value = withSpring(0.96, {damping: 12, stiffness: 300});
      // Simulate 3D tilt
      rotateX.value = withSpring('-4deg', {damping: 12});
      rotateY.value = withSpring('2deg', {damping: 12});
    }
  };

  const handlePressOut = () => {
    if (onPress) {
      scale.value = withSpring(1, {damping: 10});
      rotateX.value = withSpring('0deg', {damping: 10});
      rotateY.value = withSpring('0deg', {damping: 10});
    }
  };

  const cardStyle = {
    backgroundColor: theme.glassBg || COLORS.glassBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: theme.glassBorder || COLORS.glassBorder,
    ...SHADOWS.glass,
  };

  const CardContent = (
    <Animated.View style={[cardStyle, animatedStyle, style]}>
      {children}
    </Animated.View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
        {CardContent}
      </Pressable>
    );
  }

  return CardContent;
};

export default AnimatedCard;
