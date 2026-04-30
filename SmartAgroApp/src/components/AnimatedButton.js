import React, { useCallback, useRef, useState, useEffect, useContext } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeContext } from '../contexts/ThemeContext';
import { COLORS } from '../utils/theme';

const DEFAULT_SPRING_CONFIG = {
  damping: 15,
  stiffness: 400,
  mass: 0.8,
};

const Ripple = ({ x, y, id, color, onComplete }) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    scale.value = withTiming(4, { duration: 600, easing: Easing.out(Easing.ease) });
    opacity.value = withTiming(
      0,
      { duration: 600, easing: Easing.out(Easing.ease) },
      (finished) => {
        if (finished) {
          runOnJS(onComplete)(id);
        }
      }
    );
  }, []);

  const rippleStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: x - 50,
    top: y - 50,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: color,
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
    pointerEvents: 'none',
  }));

  return <Animated.View style={rippleStyle} />;
};

const AnimatedButton = ({
  onPress,
  onPressIn,
  onPressOut,
  title,
  children,
  style,
  textStyle,
  variant = 'primary',
  disabled = false,
  springConfig = DEFAULT_SPRING_CONFIG,
  enableRipple = true,
  enableGlow = true,
  enableTilt = true,
  enableShadow = true,
  rippleColor,
  glowColor,
  icon,
}) => {
  const { theme } = useContext(ThemeContext);

  const VARIANTS = {
    primary: {
      background: theme.primary || COLORS.primary,
      pressedBackground: theme.primaryDark || COLORS.primaryDark || '#1A3C05',
      text: '#FFFFFF',
      glow: theme.primaryLight || COLORS.primaryLight,
    },
    secondary: {
      background: theme.surface || '#FFFFFF',
      pressedBackground: theme.cardBorder || '#E0E0E0',
      text: theme.text || '#000000',
      glow: 'rgba(0, 0, 0, 0.05)',
    },
    outline: {
      background: 'transparent',
      pressedBackground: `${theme.primary || COLORS.primary}20`,
      text: theme.primary || COLORS.primary,
      glow: `${theme.primaryLight || COLORS.primaryLight}40`,
    },
    danger: {
      background: theme.error || '#D32F2F',
      pressedBackground: '#B71C1C',
      text: '#FFFFFF',
      glow: 'rgba(211, 47, 47, 0.4)',
    },
    success: {
      background: theme.success || '#388E3C',
      pressedBackground: '#2E7D32',
      text: '#FFFFFF',
      glow: 'rgba(56, 142, 60, 0.4)',
    },
  };

  const colors = VARIANTS[variant] || VARIANTS.primary;

  const scale = useSharedValue(1);
  const rotateX = useSharedValue(0);
  const rotateY = useSharedValue(0);
  const backgroundProgress = useSharedValue(0);
  const glowIntensity = useSharedValue(0);
  
  const [ripples, setRipples] = useState([]);
  const rippleIdCounter = useRef(0);

  const removeRipple = useCallback((id) => {
    setRipples((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handlePressIn = useCallback(
    (event) => {
      if (disabled) return;

      scale.value = withSpring(0.95, springConfig);
      backgroundProgress.value = withTiming(1, { duration: 200 });

      if (enableGlow) {
        glowIntensity.value = withSpring(1, { damping: 20, stiffness: 300 });
      }

      if (enableTilt) {
        const { locationX, locationY } = event.nativeEvent;
        const centerX = 75; 
        const centerY = 25; 
        
        rotateX.value = withSpring(((locationY - centerY) / centerY) * -8, { damping: 15, stiffness: 300 });
        rotateY.value = withSpring(((locationX - centerX) / centerX) * 8, { damping: 15, stiffness: 300 });
      }

      if (enableRipple) {
        const { locationX, locationY } = event.nativeEvent;
        const newRipple = { x: locationX, y: locationY, id: rippleIdCounter.current++ };
        setRipples((prev) => [...prev, newRipple]);
      }

      onPressIn?.();
    },
    [disabled, enableGlow, enableRipple, enableTilt, onPressIn, scale, backgroundProgress, glowIntensity, rotateX, rotateY, springConfig]
  );

  const handlePressOut = useCallback(() => {
    if (disabled) return;

    scale.value = withSpring(1, springConfig);
    backgroundProgress.value = withTiming(0, { duration: 200 });
    glowIntensity.value = withSpring(0, { damping: 20, stiffness: 300 });

    rotateX.value = withSpring(0, { damping: 15, stiffness: 300 });
    rotateY.value = withSpring(0, { damping: 15, stiffness: 300 });

    onPressOut?.();
  }, [disabled, onPressOut, scale, backgroundProgress, glowIntensity, rotateX, rotateY, springConfig]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      backgroundProgress.value,
      [0, 1],
      [colors.background, colors.pressedBackground]
    );

    return {
      transform: [
        { perspective: 1000 },
        { scale: scale.value },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotateY.value}deg` },
      ],
      backgroundColor,
      elevation: enableShadow ? interpolate(scale.value, [0.95, 1], [4, 8]) : 0,
    };
  });

  const glowStyle = useAnimatedStyle(() => {
    if (!enableGlow) return { opacity: 0 };

    return {
      opacity: glowIntensity.value * 0.5,
      transform: [{ scale: interpolate(glowIntensity.value, [0, 1], [0.8, 1.2]) }],
    };
  });

  const textAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(scale.value, [0.95, 1], [0.98, 1]) }],
  }));

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === 'string') {
      return <Icon name={icon} size={20} color={colors.text} style={styles.icon} />;
    }
    return icon;
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.pressableContainer, { width: '100%' }]}
    >
      <Animated.View
        style={[
          styles.button,
          enableShadow && styles.shadow,
          animatedContainerStyle,
          disabled && styles.disabled,
          variant === 'outline' && { borderWidth: 1, borderColor: colors.text },
          style,
        ]}
      >
        {enableGlow && (
          <Animated.View
            style={[
              styles.glow,
              { backgroundColor: glowColor || colors.glow },
              glowStyle,
            ]}
          />
        )}

        {ripples.map((ripple) => (
          <Ripple
            key={ripple.id}
            x={ripple.x}
            y={ripple.y}
            id={ripple.id}
            color={rippleColor || 'rgba(255, 255, 255, 0.3)'}
            onComplete={removeRipple}
          />
        ))}

        <Animated.View style={[styles.content, textAnimatedStyle]}>
          {renderIcon()}
          {children || (
            <Animated.Text
              style={[
                styles.text,
                { color: colors.text },
                disabled && styles.disabledText,
                textStyle,
              ]}
            >
              {title}
            </Animated.Text>
          )}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressableContainer: {
    alignSelf: 'flex-start',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  shadow: {
    elevation: 8,
  },
  glow: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 20,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    opacity: 0.7,
  },
});

export default AnimatedButton;
