import React, {useContext, useState} from 'react';
import {StyleSheet, TextInput, Text, View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import {ThemeContext} from '../contexts/ThemeContext';
import {COLORS, FONTS, RADIUS, SPACING} from '../utils/theme';

const AnimatedInputField = ({label, error, style, ...props}) => {
  const {theme} = useContext(ThemeContext);
  const [isFocused, setIsFocused] = useState(false);
  
  // 0 = blurred, 1 = focused
  const focusAnim = useSharedValue(0);

  const handleFocus = (e) => {
    setIsFocused(true);
    focusAnim.value = withTiming(1, {duration: 200});
    if (props.onFocus) props.onFocus(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    focusAnim.value = withTiming(0, {duration: 200});
    if (props.onBlur) props.onBlur(e);
  };

  const animatedContainerStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      focusAnim.value,
      [0, 1],
      [error ? theme.error : theme.cardBorder, error ? theme.error : theme.primary]
    );
    
    return {
      borderColor,
      elevation: focusAnim.value * 4,
    };
  });

  return (
    <View style={[styles.wrapper, style]}>
      {label && <Text style={[styles.label, {color: theme.textSecondary}]}>{label}</Text>}
      
      <Animated.View style={[styles.inputContainer, {backgroundColor: theme.surfaceLight}, animatedContainerStyle]}>
        <TextInput
          style={[styles.input, {color: theme.text}]}
          placeholderTextColor={theme.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
      </Animated.View>
      
      {error ? <Text style={[styles.error, {color: theme.error}]}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
    fontWeight: '600',
    marginLeft: 4,
  },
  inputContainer: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  input: {
    padding: SPACING.md,
    fontSize: FONTS.sizes.base,
  },
  error: {
    fontSize: FONTS.sizes.xs,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default AnimatedInputField;
