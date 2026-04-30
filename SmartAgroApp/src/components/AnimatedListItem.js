import React, {useEffect} from 'react';
import {StyleSheet} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';

const AnimatedListItem = ({children, index = 0, style}) => {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(-30);

  useEffect(() => {
    const delay = index * 70;
    opacity.value = withDelay(delay, withTiming(1, {duration: 400}));
    translateX.value = withDelay(delay, withSpring(0, {damping: 20, stiffness: 180}));
  }, [index]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{translateX: translateX.value}],
  }));

  return (
    <Animated.View style={[animStyle, style]}>
      {children}
    </Animated.View>
  );
};

export default AnimatedListItem;
