import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

const STATUSES = ['ALL', 'Pending', 'Pending Assignment', 'Under Verification', 'Approved', 'Rejected', 'Duplicate'];

export default function LeadsScreen({ route }) {
  const [search, setSearch] = useState(route?.params?.initialSearch || '');
  const [status, setStatus] = useState(route?.params?.initialStatus || 'ALL');
  const [projectId, setProjectId] = useState('ALL');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (route?.params?.initialStatus !== undefined) setStatus(route.params.initialStatus);
    if (route?.params?.initialSearch !== undefined) setSearch(route.params.initialSearch);
  }, [route?.params?.initialStatus, route?.params?.initialSearch]);

  const { data: projectsRes } = useQuery({
    queryKey: ['admin-mobile-projects'],
    queryFn: () => adminService.getProjects({ limit: 100 }),
  });
  const projects = useMemo(() => (Array.isArray(projectsRes) ? projectsRes : projectsRes?.items || []), [projectsRes]);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-leads'],
    queryFn: () => adminService.getLeads({ limit: 100 }),
  });

  const leads = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const sOk = status === 'ALL' || l.status === status;
      const pOk = projectId === 'ALL' || String(l.projectId?._id || l.projectId) === String(projectId);
      const qOk =
        !q ||
        l.leadId?.toLowerCase().includes(q) ||
        l.customer?.fullName?.toLowerCase().includes(q) ||
        l.userId?.fullName?.toLowerCase().includes(q) ||
        l.projectId?.name?.toLowerCase().includes(q);
      return sOk && pOk && qOk;
    });
  }, [leads, status, projectId, search]);

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load leads.</Text>
        <Text style={styles.meta}>
          {error?.response?.data?.message || error?.message || 'Check network connection.'}
        </Text>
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
          placeholder="Search Lead ID, customer, referrer, project..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            style={[styles.pill, projectId === 'ALL' && styles.pillActive]}
            onPress={() => setProjectId('ALL')}
          >
            <Text style={[styles.pillText, projectId === 'ALL' && styles.pillTextActive]}>All Projects</Text>
          </TouchableOpacity>
          {projects.map((p) => (
            <TouchableOpacity
              key={p._id}
              style={[styles.pill, projectId === p._id && styles.pillActive]}
              onPress={() => setProjectId(p._id)}
            >
              <Text style={[styles.pillText, projectId === p._id && styles.pillTextActive]}>{p.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {STATUSES.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.pill, status === s && styles.pillActive]}
              onPress={() => setStatus(s)}
            >
              <Text style={[styles.pillText, status === s && styles.pillTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={<Text style={styles.empty}>No leads found.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
            <View style={styles.rowBetween}>
              <Text style={styles.id}>{item.leadId}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>{item.customer?.fullName}</Text>
            <Text style={styles.meta}>
              {item.projectId?.name} • {item.categoryId?.name}
            </Text>
            <Text style={styles.ref}>
              Referred By: {item.userId ? `${item.userId.fullName} (${item.userId.mobile})` : 'Legacy'} • ₹
              {item.rewardSnapshot?.amount ?? 0}
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <View style={styles.modalCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.modalTitle}>{selected?.leadId}</Text>
                <StatusBadge status={selected?.status} />
              </View>
              <Text style={styles.sec}>Customer</Text>
              <Text style={styles.meta}>{selected?.customer?.fullName} • {selected?.customer?.mobile}</Text>
              <Text style={styles.meta}>
                {selected?.customer?.city}, {selected?.customer?.state} - {selected?.customer?.pincode}
              </Text>
              <Text style={styles.sec}>Project & Reward</Text>
              <Text style={styles.meta}>{selected?.projectId?.name} ({selected?.categoryId?.name})</Text>
              <Text style={styles.meta}>
                Reward Snapshot: ₹{selected?.rewardSnapshot?.amount ?? 0} ({selected?.rewardSnapshot?.rewardType || 'FIXED'})
              </Text>
              <Text style={styles.sec}>Referring User</Text>
              <Text style={styles.meta}>
                {selected?.userId ? `${selected.userId.fullName} (${selected.userId.mobile})` : 'Legacy / Unattributed'}
              </Text>
              {selected?.duplicateReason ? (
                <>
                  <Text style={[styles.sec, { color: COLORS.danger }]}>Duplicate Reason</Text>
                  <Text style={styles.meta}>{selected.duplicateReason}</Text>
                </>
              ) : null}
              {selected?.publicRemarks ? (
                <>
                  <Text style={styles.sec}>Manager Remarks</Text>
                  <Text style={styles.meta}>{selected.publicRemarks}</Text>
                </>
              ) : null}
              {selected?.verifiedAt ? (
                <Text style={[styles.meta, { marginTop: 6 }]}>
                  Reviewed: {new Date(selected.verifiedAt).toLocaleString('en-IN')}
                </Text>
              ) : null}
              {selected?.statusHistory?.length ? (
                <>
                  <Text style={styles.sec}>Review History</Text>
                  {selected.statusHistory.map((h, idx) => (
                    <Text key={idx} style={styles.meta}>
                      • {h.status} — {h.remarks || 'Updated'} ({new Date(h.changedAt).toLocaleDateString('en-IN')})
                    </Text>
                  ))}
                </>
              ) : null}
              <SecondaryButton title="Close" onPress={() => setSelected(null)} style={{ marginTop: 16 }} />
            </View>
          </ScrollView>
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
  id: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  ref: { fontSize: 12, color: COLORS.success, fontWeight: '700', marginTop: 5 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center' },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  sec: { fontSize: 12, fontWeight: '800', color: COLORS.blue, marginTop: 12, textTransform: 'uppercase' },
});
