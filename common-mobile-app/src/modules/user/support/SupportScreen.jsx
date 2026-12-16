import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

export default function SupportScreen() {
  const qc = useQueryClient();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const { data: tickets = [] } = useQuery({
    queryKey: ['common-user-tickets'],
    queryFn: userMobileService.getMyTickets,
  });

  const mutation = useMutation({
    mutationFn: userMobileService.createTicket,
    onSuccess: () => {
      setSubject('');
      setDescription('');
      qc.invalidateQueries({ queryKey: ['common-user-tickets'] });
      Alert.alert('Submitted', 'Support ticket created.');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Failed to submit ticket'),
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Raise Support Ticket</Text>
        <TextInput style={styles.input} placeholder="Subject" value={subject} onChangeText={setSubject} />
        <TextInput
          style={[styles.input, { minHeight: 80 }]}
          placeholder="Describe your issue..."
          multiline
          value={description}
          onChangeText={setDescription}
        />
        <PrimaryButton
          title={mutation.isPending ? 'Submitting...' : 'Submit Ticket'}
          disabled={!subject.trim() || !description.trim()}
          onPress={() => mutation.mutate({ subject, description, category: 'GENERAL' })}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>My Tickets</Text>
        {!tickets.length ? (
          <Text style={styles.empty}>No support tickets yet.</Text>
        ) : (
          tickets.map((t) => (
            <View key={t._id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketSubject}>{t.subject}</Text>
                <Text style={styles.ticketId}>{t.ticketId}</Text>
              </View>
              <StatusBadge status={t.status} />
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  ticketSubject: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  ticketId: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  empty: { fontSize: 12, color: COLORS.textSecondary },
});
