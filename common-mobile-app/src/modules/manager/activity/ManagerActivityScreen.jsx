import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { managerMobileService } from '../leads/services/mobileApi';

export default function ManagerActivityScreen() {
  const { data = [], isLoading } = useQuery({
    queryKey: ['common-mgr-activity'],
    queryFn: managerMobileService.getActivity,
  });
  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#0D9488" />;
  return (
    <FlatList
      style={styles.container}
      data={data}
      keyExtractor={(i) => i._id}
      ListEmptyComponent={<Text style={styles.empty}>No recent activity.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.action}>{item.action}</Text>
          <Text style={styles.meta}>{item.leadId?.leadId} → {item.newStatus}</Text>
        </View>
      )}
    />
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  action: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  meta: { fontSize: 12, color: '#64748B', marginTop: 4 },
  empty: { textAlign: 'center', color: '#64748B', marginTop: 40 },
});
