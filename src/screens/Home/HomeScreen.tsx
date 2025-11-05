import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { format } from 'date-fns';
import { database } from '../../database';
import { Visit, Client } from '../../database/models';
import { VisitStatus } from '../../types';
import SyncService from '../../services/SyncService';
import LocationService from '../../services/LocationService';
import { Q } from '@nozbe/watermelondb';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const [todayVisits, setTodayVisits] = useState<Visit[]>([]);
  const [syncStatus, setSyncStatus] = useState({ pendingCount: 0, failedCount: 0 });
  const [refreshing, setRefreshing] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);

  useEffect(() => {
    loadData();
    checkLocationPermission();

    // Subscribe to database changes
    const subscription = database
      .get<Visit>('visits')
      .query()
      .observe()
      .subscribe(() => {
        loadTodayVisits();
      });

    return () => subscription.unsubscribe();
  }, []);

  const loadData = async () => {
    await Promise.all([loadTodayVisits(), loadSyncStatus()]);
  };

  const loadTodayVisits = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const visitsCollection = database.get<Visit>('visits');
      const visits = await visitsCollection
        .query(
          Q.where('scheduled_date', Q.gte(today.getTime())),
          Q.where('scheduled_date', Q.lt(tomorrow.getTime())),
          Q.sortBy('scheduled_date', Q.asc)
        )
        .fetch();

      setTodayVisits(visits);
    } catch (error) {
      console.error('Error loading today visits:', error);
    }
  };

  const loadSyncStatus = async () => {
    try {
      const status = await SyncService.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Error loading sync status:', error);
    }
  };

  const checkLocationPermission = async () => {
    const hasPermission = await LocationService.hasPermissions();
    setLocationEnabled(hasPermission);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSync = async () => {
    Alert.alert('Syncing...', 'Synchronizing data with server');
    const result = await SyncService.syncAll();
    await loadSyncStatus();
    Alert.alert(
      'Sync Complete',
      `Successfully synced ${result.success} items. ${result.failed} failed.`
    );
  };

  const handleRequestLocation = async () => {
    const granted = await LocationService.requestPermissions();
    setLocationEnabled(granted);
    if (!granted) {
      Alert.alert(
        'Permission Denied',
        'Location permission is required to track visit locations.'
      );
    }
  };

  const getStatusColor = (status: VisitStatus): string => {
    switch (status) {
      case VisitStatus.PLANNED:
        return '#2196F3';
      case VisitStatus.IN_PROGRESS:
        return '#FF9800';
      case VisitStatus.COMPLETED:
        return '#4CAF50';
      case VisitStatus.CANCELLED:
        return '#F44336';
      default:
        return '#999';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sales Dashboard</Text>
        <Text style={styles.headerDate}>{format(new Date(), 'EEEE, MMMM d, yyyy')}</Text>
      </View>

      {/* Sync Status Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Sync Status</Text>
          <TouchableOpacity onPress={handleSync} style={styles.syncButton}>
            <Text style={styles.syncButtonText}>Sync Now</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.syncInfo}>
          <View style={styles.syncInfoItem}>
            <Text style={styles.syncInfoLabel}>Pending</Text>
            <Text style={styles.syncInfoValue}>{syncStatus.pendingCount}</Text>
          </View>
          <View style={styles.syncInfoItem}>
            <Text style={styles.syncInfoLabel}>Failed</Text>
            <Text style={[styles.syncInfoValue, styles.failedText]}>
              {syncStatus.failedCount}
            </Text>
          </View>
        </View>
      </View>

      {/* Location Status Card */}
      {!locationEnabled && (
        <View style={[styles.card, styles.warningCard]}>
          <Text style={styles.warningTitle}>Location Disabled</Text>
          <Text style={styles.warningText}>
            Enable location services to track visit locations
          </Text>
          <TouchableOpacity onPress={handleRequestLocation} style={styles.enableButton}>
            <Text style={styles.enableButtonText}>Enable Location</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Today's Visits Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today's Visits ({todayVisits.length})</Text>
        {todayVisits.length === 0 ? (
          <Text style={styles.emptyText}>No visits scheduled for today</Text>
        ) : (
          todayVisits.map((visit) => (
            <TouchableOpacity
              key={visit.id}
              style={styles.visitItem}
              onPress={() =>
                navigation.navigate('VisitDetail' as never, { visitId: visit.id } as never)
              }
            >
              <View style={styles.visitHeader}>
                <View
                  style={[styles.statusDot, { backgroundColor: getStatusColor(visit.status) }]}
                />
                <Text style={styles.visitClient}>Loading client...</Text>
              </View>
              <Text style={styles.visitTime}>
                {visit.scheduledDate
                  ? format(new Date(visit.scheduledDate), 'h:mm a')
                  : 'Time not set'}
              </Text>
              <Text style={styles.visitStatus}>{visit.status}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('VisitForm' as never, {} as never)}
          >
            <Text style={styles.actionButtonText}>Schedule Visit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('ClientForm' as never, {} as never)}
          >
            <Text style={styles.actionButtonText}>Add Client</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('ProductForm' as never, {} as never)}
          >
            <Text style={styles.actionButtonText}>Add Product</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6200ee',
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerDate: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  card: {
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 10,
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  syncButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  syncButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  syncInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  syncInfoItem: {
    alignItems: 'center',
  },
  syncInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  syncInfoValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  failedText: {
    color: '#F44336',
  },
  warningCard: {
    backgroundColor: '#FFF3E0',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 5,
  },
  warningText: {
    fontSize: 14,
    color: '#E65100',
    marginBottom: 10,
  },
  enableButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  enableButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  visitItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 12,
  },
  visitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  visitClient: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  visitTime: {
    fontSize: 14,
    color: '#666',
    marginLeft: 20,
  },
  visitStatus: {
    fontSize: 12,
    color: '#999',
    marginLeft: 20,
    textTransform: 'uppercase',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#6200ee',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default HomeScreen;
