import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useVisits } from '../../hooks/useVisits';
import { RootStackParamList } from '../../types';

type VisitCheckInRouteProp = RouteProp<RootStackParamList, 'VisitCheckIn'>;

const VisitCheckInScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<VisitCheckInRouteProp>();
  const { checkInVisit, checkOutVisit } = useVisits();
  const [outcome, setOutcome] = useState('');
  const [checkedIn, setCheckedIn] = useState(false);

  const handleCheckIn = async () => {
    const success = await checkInVisit(route.params.visitId);
    if (success) {
      setCheckedIn(true);
      Alert.alert('Success', 'Checked in successfully');
    }
  };

  const handleCheckOut = async () => {
    const success = await checkOutVisit(route.params.visitId, outcome);
    if (success) {
      Alert.alert('Success', 'Checked out successfully');
      navigation.goBack();
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {!checkedIn ? (
          <>
            <Text style={styles.title}>Ready to check in?</Text>
            <Text style={styles.subtitle}>
              Your location will be recorded when you check in
            </Text>
            <TouchableOpacity style={styles.button} onPress={handleCheckIn}>
              <Text style={styles.buttonText}>Check In</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>Visit in Progress</Text>
            <Text style={styles.label}>Visit Outcome</Text>
            <TextInput
              style={styles.textArea}
              value={outcome}
              onChangeText={setOutcome}
              placeholder="Enter visit outcome and notes..."
              multiline
              numberOfLines={6}
            />
            <TouchableOpacity style={styles.button} onPress={handleCheckOut}>
              <Text style={styles.buttonText}>Check Out</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30 },
  label: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 10 },
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    minHeight: 150,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#6200ee',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default VisitCheckInScreen;
