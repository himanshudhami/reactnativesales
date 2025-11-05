import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings } from '../types';

interface AppState {
  settings: AppSettings;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const defaultSettings: AppSettings = {
  serverUrl: '',
  authToken: '',
  syncInterval: 15,
  autoSync: true,
  locationTracking: true,
  biometricAuth: false,
};

export const useAppStore = create<AppState>((set) => ({
  settings: defaultSettings,
  isLoading: false,
  error: null,

  loadSettings: async () => {
    try {
      set({ isLoading: true, error: null });
      const settingsJson = await AsyncStorage.getItem('app_settings');
      if (settingsJson) {
        const settings = JSON.parse(settingsJson);
        set({ settings: { ...defaultSettings, ...settings }, isLoading: false });
      } else {
        set({ settings: defaultSettings, isLoading: false });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      set({ error: 'Failed to load settings', isLoading: false });
    }
  },

  updateSettings: async (newSettings: Partial<AppSettings>) => {
    try {
      set({ isLoading: true, error: null });
      const currentSettings = useAppStore.getState().settings;
      const updatedSettings = { ...currentSettings, ...newSettings };

      await AsyncStorage.setItem('app_settings', JSON.stringify(updatedSettings));
      set({ settings: updatedSettings, isLoading: false });
    } catch (error) {
      console.error('Error updating settings:', error);
      set({ error: 'Failed to update settings', isLoading: false });
    }
  },

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  setError: (error: string | null) => set({ error }),
}));
