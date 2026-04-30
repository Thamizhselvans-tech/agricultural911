import {
  withTiming,
  withSpring,
  withDelay,
  Easing,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';

// Spring presets
export const SPRING_CONFIG = {
  gentle: {damping: 20, stiffness: 200, mass: 0.8},
  bouncy: {damping: 10, stiffness: 300, mass: 0.6},
  stiff: {damping: 30, stiffness: 400, mass: 1},
  slow: {damping: 25, stiffness: 100, mass: 1},
};

// Timing presets
export const TIMING_CONFIG = {
  fast: {duration: 200, easing: Easing.out(Easing.cubic)},
  normal: {duration: 350, easing: Easing.out(Easing.cubic)},
  slow: {duration: 600, easing: Easing.out(Easing.cubic)},
  ease: {duration: 400, easing: Easing.inOut(Easing.ease)},
};

// Fade in animation
export const fadeIn = (value, delay = 0) => {
  'worklet';
  return withDelay(delay, withTiming(1, TIMING_CONFIG.normal));
};

// Slide up animation
export const slideUp = (value, delay = 0) => {
  'worklet';
  return withDelay(delay, withSpring(0, SPRING_CONFIG.gentle));
};

// Scale animation for card press
export const scaleDown = () => {
  'worklet';
  return withSpring(0.96, SPRING_CONFIG.stiff);
};

export const scaleUp = () => {
  'worklet';
  return withSpring(1, SPRING_CONFIG.bouncy);
};

// Staggered list item delay
export const getStaggerDelay = (index, baseDelay = 50) => {
  return index * baseDelay;
};

// Interpolate opacity and translateY for list items
export const getListItemStyle = (animValue, index) => {
  'worklet';
  const delay = getStaggerDelay(index);
  return {
    opacity: interpolate(animValue.value, [0, 1], [0, 1], Extrapolate.CLAMP),
    transform: [
      {
        translateY: interpolate(
          animValue.value,
          [0, 1],
          [40, 0],
          Extrapolate.CLAMP,
        ),
      },
    ],
  };
};
