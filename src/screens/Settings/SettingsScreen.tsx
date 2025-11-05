import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import SyncService from '../../services/SyncService';
import LocationService from '../../services/LocationService';

const SettingsScreen: React.FC = () => {
  const { settings, loadSettings, updateSettings } = useAppStore();
  const [serverUrl, setServerUrl] = useState('');
  const [syncInterval, setSyncInterval] = useState('15');

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    setServerUrl(settings.serverUrl || '');
    setSyncInterval(settings.syncInterval.toString());
  }, [settings]);

  const handleSaveServerUrl = async () => {
    await updateSettings({ serverUrl });
    Alert.alert('Success', 'Server URL saved');
  };

  const handleToggleAutoSync = async (value: boolean) => {
    await updateSettings({ autoSync: value });
    if (value) {
      SyncService.startAutoSync(settings.syncInterval);
    } else {
      SyncService.stopAutoSync();
    }
  };

  const handleToggleLocationTracking = async (value: boolean) => {
    if (value) {
      const granted = await LocationService.requestPermissions();
      if (granted) {
        await updateSettings({ locationTracking: true });
      } else {
        Alert.alert('Permission Denied', 'Location permission is required');
      }
    } else {
      await updateSettings({ locationTracking: false });
    }
  };

  const handleManualSync = async () => {
    Alert.alert('Syncing', 'Starting manual sync...');
    const result = await SyncService.syncAll();
    Alert.alert(
      'Sync Complete',
      `Successfully synced ${result.success} items. ${result.failed} failed.`
    );
  };

  const handlePullData = async () => {
    Alert.alert('Pulling Data', 'Fetching data from server...');
    await SyncService.pullFromServer();
    Alert.alert('Success', 'Data pulled from server');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Server Configuration</Text>
        <Text style={styles.label}>Server URL</Text>
        <TextInput
          style={styles.input}
          value={serverUrl}
          onChangeText={setServerUrl}
          placeholder="https://api.example.com"
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.button} onPress={handleSaveServerUrl}>
          <Text style={styles.buttonText}>Save URL</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sync Settings</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Auto Sync</Text>
            <Text style={styles.settingDescription}>
              Automatically sync data when online
            </Text>
          </View>
          <Switch
            value={settings.autoSync}
            onValueChange={handleToggleAutoSync}
            trackColor={{ false: '#767577', true: '#B388FF' }}
            thumbColor={settings.autoSync ? '#6200ee' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Location Tracking</Text>
            <Text style={styles.settingDescription}>Track location during visits</Text>
          </View>
          <Switch
            value={settings.locationTracking}
            onValueChange={handleToggleLocationTracking}
            trackColor={{ false: '#767577', true: '#B388FF' }}
            thumbColor={settings.locationTracking ? '#6200ee' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleManualSync}>
          <Text style={styles.actionButtonText}>Manual Sync</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handlePullData}>
          <Text style={styles.actionButtonText}>Pull Data from Server</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.aboutText}>Sales Rep App v1.0.0</Text>
        <Text style={styles.aboutText}>Offline-first sales management</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 15,
    borderRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8 },
  input: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#6200ee',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
  settingDescription: { fontSize: 12, color: '#666', marginTop: 3 },
  actionButton: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  actionButtonText: { color: '#1976D2', fontWeight: '600' },
  aboutText: { fontSize: 14, color: '#666', marginBottom: 5 },
});

export default SettingsScreen;
