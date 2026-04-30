import {interpolate, Extrapolate} from 'react-native-reanimated';

/**
 * Screen fade + slide transition style for Reanimated
 * @param {SharedValue} progress - navigation progress (0 to 1)
 * @param {Object} dimensions - screen dimensions
 */
export const screenTransitionStyle = (progress, dimensions) => {
  'worklet';
  const translateX = interpolate(
    progress.value,
    [0, 1],
    [dimensions.width * 0.3, 0],
    Extrapolate.CLAMP,
  );
  const opacity = interpolate(
    progress.value,
    [0, 0.5, 1],
    [0, 0.7, 1],
    Extrapolate.CLAMP,
  );
  const scale = interpolate(
    progress.value,
    [0, 1],
    [0.92, 1],
    Extrapolate.CLAMP,
  );

  return {
    opacity,
    transform: [{translateX}, {scale}],
  };
};

/**
 * Card entrance animation style
 */
export const cardEntranceStyle = animValue => {
  'worklet';
  const opacity = interpolate(
    animValue.value,
    [0, 1],
    [0, 1],
    Extrapolate.CLAMP,
  );
  const scale = interpolate(
    animValue.value,
    [0, 1],
    [0.85, 1],
    Extrapolate.CLAMP,
  );
  const translateY = interpolate(
    animValue.value,
    [0, 1],
    [30, 0],
    Extrapolate.CLAMP,
  );
  return {opacity, transform: [{scale}, {translateY}]};
};

/**
 * FAB rotation for open/close states
 */
export const fabRotationStyle = animValue => {
  'worklet';
  const rotate = interpolate(
    animValue.value,
    [0, 1],
    [0, 45],
    Extrapolate.CLAMP,
  );
  return {transform: [{rotate: `${rotate}deg`}]};
};
