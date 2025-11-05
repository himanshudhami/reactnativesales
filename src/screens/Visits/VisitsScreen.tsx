import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useVisits } from '../../hooks/useVisits';
import { format } from 'date-fns';

const VisitsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { visits } = useVisits();

  return (
    <View style={styles.container}>
      <FlatList
        data={visits}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.visitCard}
            onPress={() =>
              navigation.navigate('VisitDetail' as never, { visitId: item.id } as never)
            }
          >
            <Text style={styles.visitDate}>
              {item.scheduledDate
                ? format(new Date(item.scheduledDate), 'MMM d, yyyy h:mm a')
                : 'Not scheduled'}
            </Text>
            <Text style={styles.visitType}>{item.visitType}</Text>
            <Text style={styles.visitStatus}>{item.status}</Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No visits yet</Text>
          </View>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('VisitForm' as never, {} as never)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  listContent: { padding: 15 },
  visitCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 3,
  },
  visitDate: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  visitType: { fontSize: 14, color: '#666', marginBottom: 3 },
  visitStatus: { fontSize: 12, color: '#999', textTransform: 'uppercase' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyText: { fontSize: 18, color: '#999' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  fabText: { fontSize: 32, color: '#fff' },
});

export default VisitsScreen;
