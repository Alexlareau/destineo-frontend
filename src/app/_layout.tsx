import '@/i18n';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';

import { getOrCreateInstallationToken } from '@/services/installation-profile';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    getOrCreateInstallationToken().catch((error) => {
      console.error('Error getting or creating installation token:', error);
    });
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="travel" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen 
        name="connexion" 
        options={{ 
          title: 'Connexion',
          headerStyle: { backgroundColor: '#1E3A8A'}, 
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { color: '#FFFFFF', fontWeight: 'bold' },
        }} />
    </Stack>
  );
}
