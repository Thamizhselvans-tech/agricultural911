import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Note: User must configure their own webClientId in Google Cloud Console
    // They will need to inject it here or via process.env
    GoogleSignin.configure({
      webClientId: 'YOUR_WEB_CLIENT_ID_HERE', 
      offlineAccess: true,
    });

    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      const userData = await AsyncStorage.getItem('@auth_user');
      
      if (token && userData) {
        setUserToken(token);
        setUser(JSON.parse(userData));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Failed to load session', e);
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const tokens = await GoogleSignin.getTokens();
      
      // Send token to our backend to verify and get our JWT
      const res = await api.post('/auth/google', { idToken: tokens.idToken });
      
      if (res.success) {
        const { token, user: dbUser } = res;
        setUserToken(token);
        setUser(dbUser);
        
        await AsyncStorage.setItem('@auth_token', token);
        await AsyncStorage.setItem('@auth_user', JSON.stringify(dbUser));
        
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        return { success: true };
      } else {
        return { success: false, message: 'Backend authentication failed' };
      }
    } catch (error) {
      console.error(error);
      let message = 'An unknown error occurred';
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        message = 'Sign in was cancelled';
      } else if (error.code === statusCodes.IN_PROGRESS) {
        message = 'Sign in is already in progress';
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        message = 'Play services not available or outdated';
      }
      return { success: false, message };
    }
  };

  const signInWithAdmin = async (adminId) => {
    try {
      const res = await api.post('/auth/admin', { adminId });
      
      if (res.success) {
        const { token, user: dbUser } = res;
        setUserToken(token);
        setUser(dbUser);
        
        await AsyncStorage.setItem('@auth_token', token);
        await AsyncStorage.setItem('@auth_user', JSON.stringify(dbUser));
        
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        return { success: true };
      } else {
        return { success: false, message: 'Invalid Admin ID' };
      }
    } catch (error) {
      console.error(error);
      return { success: false, message: 'Admin authentication failed' };
    }
  };

  const signOut = async () => {
    try {
      await GoogleSignin.signOut();
      setUser(null);
      setUserToken(null);
      await AsyncStorage.removeItem('@auth_token');
      await AsyncStorage.removeItem('@auth_user');
      delete api.defaults.headers.common['Authorization'];
    } catch (error) {
      console.error('Sign out error', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userToken, isLoading, signInWithGoogle, signInWithAdmin, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
