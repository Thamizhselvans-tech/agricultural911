import React, {useEffect} from 'react';
import {StyleSheet, View, Dimensions} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withDelay,
} from 'react-native-reanimated';

const {width, height} = Dimensions.get('window');

// Generate random particles
const PARTICLES = Array.from({length: 15}).map((_, i) => ({
  id: i,
  size: Math.random() * 6 + 4,
  left: Math.random() * width,
  delay: Math.random() * 4000,
  duration: Math.random() * 5000 + 10000,
}));

const Particle = ({particle}) => {
  const translateY = useSharedValue(height + 50);
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(particle.left);

  useEffect(() => {
    // Float upwards infinitely
    translateY.value = withDelay(
      particle.delay,
      withRepeat(
        withTiming(-50, {duration: particle.duration, easing: Easing.linear}),
        -1,
        false
      )
    );

    // Fade in and out
    opacity.value = withDelay(
      particle.delay,
      withRepeat(
        withTiming(Math.random() * 0.3 + 0.1, {duration: particle.duration / 2, easing: Easing.inOut(Easing.ease)}),
        -1,
        true
      )
    );

    // Slight horizontal sway
    translateX.value = withDelay(
      particle.delay,
      withRepeat(
        withTiming(particle.left + (Math.random() * 40 - 20), {
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}, {translateX: translateX.value}],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {width: particle.size, height: particle.size},
        animatedStyle,
      ]}
    />
  );
};

const ParticleBackground = ({colors = ['#0a1911', '#0d2b1c', '#000000'], children}) => {
  return (
    <View style={styles.container}>
      <LinearGradient colors={colors} style={StyleSheet.absoluteFillObject} />
      {PARTICLES.map(p => (
        <Particle key={p.id} particle={p} />
      ))}
      <View style={StyleSheet.absoluteFillObject}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  particle: {
    position: 'absolute',
    top: 0,
    backgroundColor: 'rgba(150, 255, 150, 0.5)',
    borderRadius: 50,
  },
});

export default ParticleBackground;
