import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { EarnInput, EarnPrimaryButton, EarnStatusBadge } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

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
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Raise Support Ticket</Text>
          <EarnInput label="Subject" required placeholder="Brief summary of your issue" value={subject} onChangeText={setSubject} />
          <EarnInput
            label="Description"
            required
            multiline
            placeholder="Describe your issue in detail..."
            value={description}
            onChangeText={setDescription}
          />
          <EarnPrimaryButton
            title="Submit Ticket"
            loading={mutation.isPending}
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
                <EarnStatusBadge status={t.status} />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: USER_COLORS.bg, padding: 16 },
  card: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: USER_COLORS.primary, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: USER_COLORS.bg,
  },
  ticketSubject: { fontSize: 14, fontWeight: '700', color: USER_COLORS.textPrimary },
  ticketId: { fontSize: 11, color: USER_COLORS.textSecondary, marginTop: 2 },
  empty: { fontSize: 12, color: USER_COLORS.textSecondary },
});
