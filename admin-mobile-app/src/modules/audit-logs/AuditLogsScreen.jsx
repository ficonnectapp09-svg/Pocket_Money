import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function AuditLogsScreen() {
  const [search, setSearch] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-audit'],
    queryFn: () => adminService.getAuditLogs({ limit: 100 }),
  });

  const logs = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter(
      (l) =>
        !q ||
        l.action?.toLowerCase().includes(q) ||
        l.actorRole?.toLowerCase().includes(q) ||
        l.targetCollection?.toLowerCase().includes(q)
    );
  }, [logs, search]);

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Search size={16} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search action, role, module..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={<Text style={styles.empty}>No audit logs found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.action}>{item.action}</Text>
            <Text style={styles.meta}>
              Role: {item.actorRole} • Module: {item.targetCollection || '—'}
            </Text>
            {item.reason ? <Text style={styles.meta}>Reason: {item.reason}</Text> : null}
            <Text style={styles.time}>{new Date(item.createdAt).toLocaleString('en-IN')}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  action: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  time: { fontSize: 10, color: COLORS.textSecondary, marginTop: 6 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});
