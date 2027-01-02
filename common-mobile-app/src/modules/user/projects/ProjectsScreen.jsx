import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import ProjectCard from '../../../components/user/ProjectCard';
import ReferAndEarnHeading from '../../../components/user/ReferAndEarnHeading';
import {
  EarnEmptyState,
  EarnErrorState,
  EarnSkeletonList,
} from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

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
      <Text style={styles.subtitle}>
        Explore eligible projects, refer customers and earn rewards.
      </Text>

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
        {['ALL', 'Active'].map((f) => {
          const active = statusFilter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setStatusFilter(f)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {f === 'ALL' ? `All (${projects.length})` : 'Active'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filteredProjects}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListHeaderComponent={<ReferAndEarnHeading title="REFER & EARN" />}
        contentContainerStyle={{ paddingBottom: 112, flexGrow: 1 }}
        ListEmptyComponent={
          <EarnEmptyState
            title="No Projects Available"
            subtitle="Active referral projects will appear here once published."
          />
        }
        renderItem={({ item, index }) => (
          <ProjectCard
            project={item}
            index={index}
            onPress={() => navigation.navigate('ProjectDetail', { id: item._id, name: item.name })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: USER_COLORS.bg, paddingHorizontal: 14, paddingTop: 10 },
  subtitle: { fontSize: 12, color: USER_COLORS.textSecondary, marginBottom: 10 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: 999,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: USER_COLORS.textPrimary },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  pillActive: { backgroundColor: USER_COLORS.primary, borderColor: USER_COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.textPrimary },
  pillTextActive: { color: USER_COLORS.white },
  gridRow: { justifyContent: 'space-between', marginBottom: 12 },
});
