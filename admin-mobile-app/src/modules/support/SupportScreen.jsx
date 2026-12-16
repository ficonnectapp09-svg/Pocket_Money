import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

const TICKET_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function SupportScreen() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('IN_PROGRESS');

  const { data: tickets = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-support'],
    queryFn: adminService.getSupportTickets,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => adminService.updateSupportTicket(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-mobile-support'] });
      setSelected(null);
      setReply('');
      Alert.alert('Updated', 'Support ticket updated.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Update failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={tickets}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={<Text style={styles.empty}>No support tickets found.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              setSelected(item);
              setStatus(item.status || 'IN_PROGRESS');
              setReply(item.adminReply || '');
            }}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.id}>{item.ticketId}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.meta}>
              {item.userId?.fullName || 'User'} ({item.userId?.mobile || '—'})
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selected?.subject}</Text>
            <Text style={styles.meta}>{selected?.description}</Text>

            <Text style={styles.label}>Status</Text>
            <View style={styles.rowChips}>
              {TICKET_STATUSES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, status === s && styles.chipActive]}
                  onPress={() => setStatus(s)}
                >
                  <Text style={[styles.chipText, status === s && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.input, { minHeight: 80 }]}
              placeholder="Admin response..."
              multiline
              value={reply}
              onChangeText={setReply}
            />

            <View style={styles.modalBtns}>
              <SecondaryButton title="Close" onPress={() => setSelected(null)} style={{ flex: 1 }} />
              <PrimaryButton
                title={updateMutation.isPending ? 'Saving...' : 'Update Ticket'}
                disabled={updateMutation.isPending}
                onPress={() =>
                  updateMutation.mutate({
                    id: selected._id,
                    payload: { status, adminReply: reply.trim() },
                  })
                }
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  subject: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 6 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginTop: 12, marginBottom: 6 },
  rowChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 11, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: COLORS.white },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 13, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
