import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useClient, useClients } from '../../hooks/useClients';
import { useVisits } from '../../hooks/useVisits';
import { RootStackParamList } from '../../types';
import { Visit } from '../../database/models';
import { format } from 'date-fns';

type ClientDetailRouteProp = RouteProp<RootStackParamList, 'ClientDetail'>;

const ClientDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<ClientDetailRouteProp>();
  const clientId = route.params.clientId;

  const { client, loading: loadingClient } = useClient(clientId);
  const { deleteClient } = useClients();
  const { getVisitsByClient } = useVisits();
  const [visits, setVisits] = useState<Visit[]>([]);

  useEffect(() => {
    if (clientId) {
      loadClientVisits();
    }
  }, [clientId]);

  const loadClientVisits = async () => {
    const clientVisits = await getVisitsByClient(clientId);
    setVisits(clientVisits);
  };

  const handleEdit = () => {
    navigation.navigate('ClientForm' as never, { clientId } as never);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Client',
      'Are you sure you want to delete this client? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteClient(clientId);
            if (success) {
              Alert.alert('Success', 'Client deleted successfully');
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleScheduleVisit = () => {
    navigation.navigate('VisitForm' as never, { clientId } as never);
  };

  if (loadingClient) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  if (!client) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Client not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{client.name}</Text>
        {client.syncStatus === 'pending' && (
          <View style={styles.syncBadge}>
            <Text style={styles.syncBadgeText}>Pending Sync</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        {client.email && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{client.email}</Text>
          </View>
        )}
        {client.phone && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{client.phone}</Text>
          </View>
        )}
        {client.address && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address:</Text>
            <Text style={styles.infoValue}>{client.address}</Text>
          </View>
        )}
      </View>

      {client.notes && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.notes}>{client.notes}</Text>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Visit History ({visits.length})</Text>
          <TouchableOpacity onPress={handleScheduleVisit}>
            <Text style={styles.linkText}>Schedule Visit</Text>
          </TouchableOpacity>
        </View>
        {visits.length === 0 ? (
          <Text style={styles.emptyText}>No visits yet</Text>
        ) : (
          visits.map((visit) => (
            <TouchableOpacity
              key={visit.id}
              style={styles.visitItem}
              onPress={() =>
                navigation.navigate('VisitDetail' as never, { visitId: visit.id } as never)
              }
            >
              <Text style={styles.visitDate}>
                {visit.scheduledDate
                  ? format(new Date(visit.scheduledDate), 'MMM d, yyyy h:mm a')
                  : 'Date not set'}
              </Text>
              <Text style={styles.visitStatus}>{visit.status}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
          <Text style={styles.editButtonText}>Edit Client</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Client</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#6200ee',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  syncBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  syncBadgeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 80,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  notes: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  linkText: {
    color: '#6200ee',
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
  visitDate: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  visitStatus: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#6200ee',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#F44336',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
});

export default ClientDetailScreen;
