import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useVisit } from '../../hooks/useVisits';
import { RootStackParamList, VisitStatus } from '../../types';
import { format } from 'date-fns';

type VisitDetailRouteProp = RouteProp<RootStackParamList, 'VisitDetail'>;

const VisitDetailScreen: React.FC = () => {
  const route = useRoute<VisitDetailRouteProp>();
  const navigation = useNavigation();
  const { visit } = useVisit(route.params.visitId);

  if (!visit) return <View style={styles.container}><Text>Loading...</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>{visit.status}</Text>

        <Text style={styles.label}>Type</Text>
        <Text style={styles.value}>{visit.visitType}</Text>

        {visit.scheduledDate && (
          <>
            <Text style={styles.label}>Scheduled Date</Text>
            <Text style={styles.value}>
              {format(new Date(visit.scheduledDate), 'MMM d, yyyy h:mm a')}
            </Text>
          </>
        )}

        {visit.notes && (
          <>
            <Text style={styles.label}>Notes</Text>
            <Text style={styles.value}>{visit.notes}</Text>
          </>
        )}

        {visit.outcome && (
          <>
            <Text style={styles.label}>Outcome</Text>
            <Text style={styles.value}>{visit.outcome}</Text>
          </>
        )}
      </View>

      {visit.status === VisitStatus.PLANNED && (
        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            navigation.navigate('VisitCheckIn' as never, { visitId: visit.id } as never)
          }
        >
          <Text style={styles.buttonText}>Check In</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  card: { backgroundColor: '#fff', margin: 15, padding: 15, borderRadius: 8, elevation: 3 },
  label: { fontSize: 14, fontWeight: '600', color: '#666', marginTop: 10 },
  value: { fontSize: 16, color: '#333', marginTop: 5 },
  button: {
    backgroundColor: '#6200ee',
    margin: 15,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default VisitDetailScreen;
