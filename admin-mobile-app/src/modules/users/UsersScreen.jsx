import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

function maskAcc(acc) {
  if (!acc) return 'Not set';
  const s = String(acc);
  return s.length <= 4 ? s : `•••• ${s.slice(-4)}`;
}

export default function UsersScreen({ route }) {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(route?.params?.initialStatus || 'ALL');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (route?.params?.initialStatus) setStatusFilter(route.params.initialStatus);
  }, [route?.params?.initialStatus]);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-users'],
    queryFn: () => adminService.getUsers({ limit: 100 }),
  });

  const users = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const sOk = statusFilter === 'ALL' || u.status === statusFilter;
      const qOk =
        !q ||
        u.fullName?.toLowerCase().includes(q) ||
        u.mobile?.includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.userId?.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [users, statusFilter, search]);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateUserStatus(id, { status }),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['admin-mobile-users'] });
      qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
      setSelected(updated);
      Alert.alert('Updated', `User status changed to ${updated.status}.`);
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Status update failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load users.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Search size={16} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search name, mobile, email, ID..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['ALL', 'ACTIVE', 'INACTIVE', 'SUSPENDED'].map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.pill, statusFilter === s && styles.pillActive]}
              onPress={() => setStatusFilter(s)}
            >
              <Text style={[styles.pillText, statusFilter === s && styles.pillTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={<Text style={styles.empty}>No users found.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
            <View style={styles.rowBetween}>
              <Text style={styles.uid}>{item.userId}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>{item.fullName}</Text>
            <Text style={styles.meta}>{item.mobile} • {item.email}</Text>
            <Text style={styles.meta}>
              {[item.city, item.state].filter(Boolean).join(', ')} • Ref: {item.ownReferralCode || '—'}
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selected?.fullName}</Text>
            <Text style={styles.meta}>User ID: {selected?.userId}</Text>
            <Text style={styles.meta}>Mobile: {selected?.mobile}</Text>
            <Text style={styles.meta}>Email: {selected?.email}</Text>
            <Text style={styles.meta}>
              Address: {[selected?.city, selected?.district, selected?.state, selected?.pincode].filter(Boolean).join(', ')}
            </Text>
            <Text style={styles.meta}>Referral Code: {selected?.ownReferralCode || '—'}</Text>
            <Text style={styles.meta}>
              Bank: {selected?.bankDetails?.bankName || 'Not set'} ({maskAcc(selected?.bankDetails?.accountNumber)})
            </Text>
            <Text style={styles.meta}>UPI: {selected?.bankDetails?.upiId || 'Not set'}</Text>

            <View style={{ gap: 8, marginTop: 16 }}>
              {selected?.status !== 'ACTIVE' && (
                <PrimaryButton
                  title="Activate User"
                  disabled={statusMutation.isPending}
                  onPress={() => statusMutation.mutate({ id: selected._id, status: 'ACTIVE' })}
                />
              )}
              {selected?.status === 'ACTIVE' && (
                <SecondaryButton
                  title="Deactivate User"
                  disabled={statusMutation.isPending}
                  onPress={() => statusMutation.mutate({ id: selected._id, status: 'INACTIVE' })}
                />
              )}
              {selected?.status !== 'SUSPENDED' && (
                <SecondaryButton
                  title="Suspend User"
                  disabled={statusMutation.isPending}
                  onPress={() => statusMutation.mutate({ id: selected._id, status: 'SUSPENDED' })}
                />
              )}
              <SecondaryButton title="Close" onPress={() => setSelected(null)} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  err: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, marginBottom: 10 },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  pillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  pillTextActive: { color: COLORS.white },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  uid: { fontSize: 11, fontWeight: '700', color: COLORS.blue },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginBottom: 8 },
});
