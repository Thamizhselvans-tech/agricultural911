import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, withDelay } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { COLORS, FONTS, RADIUS, SPACING, SHADOWS } from '../utils/theme';

const LoginScreen = () => {
  const { signInWithGoogle, signInWithAdmin, isLoading } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [error, setError] = useState('');

  // Animations
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.5);
  const formTranslateY = useSharedValue(100);
  const formOpacity = useSharedValue(0);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 1000 });
    logoScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    
    formOpacity.value = withDelay(400, withTiming(1, { duration: 800 }));
    formTranslateY.value = withDelay(400, withSpring(0, { damping: 15, stiffness: 100 }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formTranslateY.value }],
  }));

  const handleGoogleSignIn = async () => {
    setError('');
    setIsSigningIn(true);
    const res = await signInWithGoogle();
    if (!res?.success) setError(res?.message || 'Login failed');
    setIsSigningIn(false);
  };

  const handleAdminSignIn = async () => {
    if (!adminId) {
      setError('Enter an Admin ID');
      return;
    }
    setError('');
    setIsSigningIn(true);
    const res = await signInWithAdmin(adminId);
    if (!res.success) setError(res.message);
    setIsSigningIn(false);
  };

  return (
    <KeyboardAvoidingView 
      style={{flex: 1}} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={theme.gradientColors}
        style={styles.container}
      >
        <View style={styles.content}>
          
          {/* Animated Logo */}
          <Animated.View style={[styles.logoContainer, logoStyle]}>
            <View style={[styles.iconCircle, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
              <Icon name="sprout" size={60} color={COLORS.primary} />
            </View>
            <Text style={[styles.title, { color: theme.text }]}>Smart Agro</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Premium Farm Management</Text>
          </Animated.View>

          {/* Animated Login Button Area */}
          <Animated.View style={[styles.loginContainer, formStyle, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
            
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity 
              style={styles.googleButton} 
              onPress={handleGoogleSignIn}
              disabled={isSigningIn}
              activeOpacity={0.8}
            >
              {isSigningIn ? (
                <ActivityIndicator color="#000" />
              ) : (
                <>
                  <Icon name="google" size={24} color="#DB4437" style={styles.googleIcon} />
                  <Text style={styles.googleButtonText}>Continue with Google</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={[styles.dividerLine, { backgroundColor: theme.cardBorder }]} />
              <Text style={[styles.dividerText, { color: theme.textMuted }]}>OR</Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.cardBorder }]} />
            </View>

            <View style={styles.adminContainer}>
              <TextInput
                style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="Admin ID (e.g., tptata@123)"
                placeholderTextColor={theme.textMuted}
                value={adminId}
                onChangeText={setAdminId}
                autoCapitalize="none"
              />
              <TouchableOpacity 
                style={styles.adminButton}
                onPress={handleAdminSignIn}
                disabled={isSigningIn}
              >
                <Icon name="arrow-right" size={24} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.footerText, { color: theme.textMuted }]}>
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </Text>
          </Animated.View>

        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-around',
    padding: SPACING.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    ...SHADOWS.glass,
  },
  title: {
    fontSize: 36,
    fontWeight: FONTS.weights.heavy,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    marginTop: SPACING.sm,
    fontWeight: FONTS.weights.medium,
    letterSpacing: 0.5,
  },
  loginContainer: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    ...SHADOWS.glass,
    alignItems: 'center',
  },
  errorText: {
    color: COLORS.error,
    marginBottom: SPACING.md,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.bold,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    width: '100%',
    ...SHADOWS.md,
  },
  googleIcon: {
    marginRight: SPACING.md,
  },
  googleButtonText: {
    color: COLORS.black,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.bold,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: SPACING.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.bold,
  },
  adminContainer: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
  },
  adminButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    fontSize: FONTS.sizes.xs,
    textAlign: 'center',
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
  }
});

export default LoginScreen;
