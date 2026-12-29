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
import { Briefcase, Search } from 'lucide-react-native';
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
        <Briefcase size={24} color={USER_COLORS.accent} />
      </View>
    );
  }
  return <Image source={{ uri }} style={styles.thumb} resizeMode="cover" onError={() => setFailed(true)} />;
}

export default function ProjectsScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-projects'],
    queryFn: () => userMobileService.getProjects({ limit: 100 }),
    retry: 1,
  });

  const projects = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filteredProjects = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return projects.filter(
      (p) =>
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }, [projects, searchText]);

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
          placeholder="Search active projects..."
          placeholderTextColor={USER_COLORS.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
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
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <ProjectThumbnail uri={item.bannerUrl || item.imageUrl} />
              <View style={{ flex: 1 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{item.projectCode}</Text>
                  <EarnStatusBadge status={item.status} />
                </View>
                <Text style={styles.name}>{item.name}</Text>
                {item.effectiveReward ? (
                  <View style={styles.rewardTag}>
                    <Text style={styles.rewardText}>
                      Earn ₹{item.effectiveReward.amount} ({item.effectiveReward.rewardType || 'FIXED'})
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {item.description ? (
              <Text style={styles.desc} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}

            {item.eligibilityConditions ? (
              <Text style={styles.elig} numberOfLines={2}>
                Eligibility: {item.eligibilityConditions}
              </Text>
            ) : null}

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.detailsBtn}
                onPress={() => navigation.navigate('ProjectDetail', { id: item._id, name: item.name })}
              >
                <Text style={styles.detailsText}>View Details</Text>
              </TouchableOpacity>
              {item.status === 'Active' && (
                <TouchableOpacity
                  style={styles.referBtn}
                  onPress={() =>
                    navigation.navigate('SubmitLead', { projectId: item._id, projectName: item.name })
                  }
                >
                  <Text style={styles.referText}>Refer Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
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
    marginBottom: 12,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: USER_COLORS.textPrimary },
  card: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  thumb: { width: 54, height: 54, borderRadius: USER_RADIUS.md, backgroundColor: USER_COLORS.bg },
  thumbFallback: {
    width: 54,
    height: 54,
    borderRadius: USER_RADIUS.md,
    backgroundColor: USER_COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 11, fontWeight: '800', color: USER_COLORS.textSecondary },
  name: { fontSize: 16, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 3 },
  rewardTag: {
    alignSelf: 'flex-start',
    backgroundColor: USER_COLORS.accentSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 5,
  },
  rewardText: { fontSize: 11, fontWeight: '800', color: USER_COLORS.primary },
  desc: { fontSize: 12, color: USER_COLORS.textSecondary, marginTop: 10, lineHeight: 18 },
  elig: { fontSize: 11, color: USER_COLORS.primary, marginTop: 6, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  detailsBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: USER_COLORS.border,
    borderRadius: USER_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: USER_COLORS.surfaceMuted,
  },
  detailsText: { fontSize: 13, fontWeight: '700', color: USER_COLORS.primary },
  referBtn: {
    flex: 1,
    backgroundColor: USER_COLORS.accent,
    borderRadius: USER_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  referText: { fontSize: 13, fontWeight: '800', color: USER_COLORS.white },
});
