import React, { useEffect, useState } from 'react';
import { StatusBar, Alert, ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RootNavigator from './src/navigation/RootNavigator';
import { useAppStore } from './src/store/useAppStore';
import SyncService from './src/services/SyncService';
import LocationService from './src/services/LocationService';

// Create a React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  const { loadSettings, settings } = useAppStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    // Start auto-sync if enabled
    if (settings.autoSync) {
      SyncService.startAutoSync(settings.syncInterval);
    }

    return () => {
      SyncService.stopAutoSync();
    };
  }, [settings.autoSync, settings.syncInterval]);

  const initializeApp = async () => {
    try {
      // Load app settings
      await loadSettings();

      // Request location permissions if enabled
      const store = useAppStore.getState();
      if (store.settings.locationTracking) {
        const hasPermission = await LocationService.hasPermissions();
        if (!hasPermission) {
          const granted = await LocationService.requestPermissions();
          if (!granted) {
            Alert.alert(
              'Location Permission',
              'Location tracking is disabled. You can enable it in Settings.',
              [{ text: 'OK' }]
            );
          }
        }
      }

      // Check online status and sync if needed
      const isOnline = await SyncService.checkOnlineStatus();
      if (isOnline && store.settings.autoSync) {
        // Perform initial sync in the background
        SyncService.syncAll().catch((error) => {
          console.error('Initial sync failed:', error);
        });
      }

      setIsInitializing(false);
    } catch (error) {
      console.error('App initialization error:', error);
      Alert.alert(
        'Initialization Error',
        'Failed to initialize the app. Please restart.',
        [{ text: 'OK' }]
      );
      setIsInitializing(false);
    }
  };

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar barStyle="light-content" backgroundColor="#6200ee" />
        <RootNavigator />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});

export default App;
