import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, ChevronRight, Search } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import {
  EarnEmptyState,
  EarnErrorState,
  EarnSkeletonList,
  EarnStatusBadge,
} from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

function ProjectThumbnail({ uri }) {
  const [failed, setFailed] = useState(false);
  if (!uri || failed) {
    return (
      <View style={styles.thumbFallback}>
        <Briefcase size={24} color={USER_COLORS.primary} />
      </View>
    );
  }
  return <Image source={{ uri }} style={styles.thumb} resizeMode="cover" onError={() => setFailed(true)} />;
}

export default function ProjectsScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-projects'],
    queryFn: () => userMobileService.getProjects({ limit: 100 }),
    retry: 1,
  });

  const projects = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filteredProjects = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return projects.filter((p) => {
      const sOk =
        statusFilter === 'ALL' ||
        (statusFilter === 'Active' ? p.status === 'Active' : p.status !== 'Active');
      const qOk =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [projects, searchText, statusFilter]);

  if (isLoading) return <EarnSkeletonList count={4} />;
  if (isError) {
    return (
      <EarnErrorState
        message={error?.response?.data?.message || error?.message || 'Unable to load projects.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Search size={17} color={USER_COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search projects..."
          placeholderTextColor={USER_COLORS.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <View style={styles.filterRow}>
        {['ALL', 'Active', 'Inactive'].map((f) => {
          const active = statusFilter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setStatusFilter(f)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {f === 'ALL' ? 'All Projects' : f}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filteredProjects}
        keyExtractor={(item) => item._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={{ paddingBottom: 28, flexGrow: 1 }}
        ListEmptyComponent={
          <EarnEmptyState
            title="No Projects Available"
            subtitle="Active referral projects will appear here once published."
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.card}
            onPress={() => navigation.navigate('ProjectDetail', { id: item._id, name: item.name })}
          >
            <View style={styles.cardTop}>
              <ProjectThumbnail uri={item.bannerUrl || item.imageUrl} />
              <View style={{ flex: 1 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  <EarnStatusBadge status={item.status} />
                </View>
                {item.description ? (
                  <Text style={styles.desc} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
                <View style={styles.footRow}>
                  <Text style={styles.rewardText}>
                    {item.effectiveReward ? `₹${item.effectiveReward.amount} / Lead` : item.projectCode}
                  </Text>
                  <ChevronRight size={17} color={USER_COLORS.textSecondary} />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: USER_COLORS.bg, paddingHorizontal: 16, paddingTop: 12 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: USER_RADIUS.md,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: USER_COLORS.textPrimary },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  pillActive: { backgroundColor: USER_COLORS.primary, borderColor: USER_COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.textPrimary },
  pillTextActive: { color: USER_COLORS.white },
  card: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 56, height: 56, borderRadius: USER_RADIUS.md, backgroundColor: USER_COLORS.bg },
  thumbFallback: {
    width: 56,
    height: 56,
    borderRadius: USER_RADIUS.md,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary, flex: 1 },
  desc: { fontSize: 12, color: USER_COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  footRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  rewardText: { fontSize: 13, fontWeight: '800', color: USER_COLORS.success },
});
