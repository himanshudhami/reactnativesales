import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useVisits } from '../../hooks/useVisits';
import { useClients } from '../../hooks/useClients';
import { VisitType } from '../../types';

const VisitFormScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { createVisit } = useVisits();
  const { clients } = useClients();
  const [selectedClientId, setSelectedClientId] = useState((route.params as any)?.clientId || '');
  const [visitType, setVisitType] = useState<VisitType>(VisitType.SCHEDULED);

  const handleSave = async () => {
    if (!selectedClientId) {
      Alert.alert('Error', 'Please select a client');
      return;
    }
    const visit = await createVisit({
      clientId: selectedClientId,
      visitType,
      scheduledDate: new Date(),
    });
    if (visit) {
      Alert.alert('Success', 'Visit scheduled');
      navigation.goBack();
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Visit Type</Text>
        <View style={styles.typeButtons}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              visitType === VisitType.SCHEDULED && styles.typeButtonActive,
            ]}
            onPress={() => setVisitType(VisitType.SCHEDULED)}
          >
            <Text
              style={[
                styles.typeButtonText,
                visitType === VisitType.SCHEDULED && styles.typeButtonTextActive,
              ]}
            >
              Scheduled
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton,
              visitType === VisitType.UNSCHEDULED && styles.typeButtonActive,
            ]}
            onPress={() => setVisitType(VisitType.UNSCHEDULED)}
          >
            <Text
              style={[
                styles.typeButtonText,
                visitType === VisitType.UNSCHEDULED && styles.typeButtonTextActive,
              ]}
            >
              Unscheduled
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Select Client</Text>
        {clients.map((client) => (
          <TouchableOpacity
            key={client.id}
            style={[
              styles.clientOption,
              selectedClientId === client.id && styles.clientOptionActive,
            ]}
            onPress={() => setSelectedClientId(client.id)}
          >
            <Text style={styles.clientName}>{client.name}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Schedule Visit</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: { padding: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 10, color: '#333' },
  typeButtons: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  typeButtonActive: { backgroundColor: '#6200ee', borderColor: '#6200ee' },
  typeButtonText: { color: '#666' },
  typeButtonTextActive: { color: '#fff', fontWeight: 'bold' },
  clientOption: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  clientOptionActive: { borderColor: '#6200ee', backgroundColor: '#E8E4F3' },
  clientName: { fontSize: 16, color: '#333' },
  button: {
    backgroundColor: '#6200ee',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default VisitFormScreen;
