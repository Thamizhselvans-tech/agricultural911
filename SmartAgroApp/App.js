import React from 'react';
import {StatusBar} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {NavigationContainer} from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import {ThemeProvider} from './src/contexts/ThemeContext';
import {AuthProvider} from './src/contexts/AuthContext';

import axios from 'axios';
import { API_BASE_URL } from '@env';

const App = () => {
  React.useEffect(() => {
    // Wake up the Render server instantly when app opens
    const wakeUpServer = async () => {
      try {
        console.log('📡 Waking up Render server...');
        await axios.get(`${API_BASE_URL}/health`);
        console.log('✅ Server is awake!');
      } catch (err) {
        console.log('⏳ Server is still waking up...');
      }
    };
    wakeUpServer();
  }, []);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <ThemeProvider>
        <AuthProvider>
          <StatusBar
            barStyle="dark-content"
            backgroundColor="transparent"
            translucent={true}
          />
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
};

export default App;
