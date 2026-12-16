import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, FolderOpen } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

export default function CategoriesScreen({ navigation }) {
  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['common-user-categories'],
    queryFn: userMobileService.getCategories,
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <AlertCircle size={34} color={COLORS.danger} />
        <Text style={styles.errTitle}>Failed to load categories</Text>
        <Text style={styles.errSub}>
          {error?.response?.data?.message || 'Check your network connection and retry.'}
        </Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 14, paddingHorizontal: 24 }} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
      data={categories}
      keyExtractor={(item) => item._id}
      onRefresh={refetch}
      refreshing={isRefetching}
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <FolderOpen size={34} color={COLORS.textSecondary} />
          <Text style={styles.emptyTitle}>No Active Categories Available</Text>
          <Text style={styles.errSub}>Categories published by Admin will appear here automatically.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.card}
          onPress={() =>
            navigation.navigate('UserTabs', {
              screen: 'UserProjects',
              params: { categoryId: item._id },
            })
          }
        >
          <Text style={styles.name}>{item.name}</Text>
          {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
          <Text style={styles.link}>Explore Projects →</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  errTitle: { fontSize: 16, fontWeight: '800', color: COLORS.danger, marginTop: 8 },
  errSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  desc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  link: { fontSize: 12, fontWeight: '700', color: COLORS.blue, marginTop: 12 },
  emptyCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 28, alignItems: 'center', marginTop: 24, borderWidth: 1, borderColor: COLORS.border },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 10 },
});
