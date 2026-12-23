import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, AlertCircle, Search } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

function ProjectThumbnail({ uri }) {
  const [failed, setFailed] = useState(false);
  if (!uri || failed) {
    return (
      <View style={styles.thumbFallback}>
        <Briefcase size={24} color={COLORS.navy} />
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      style={styles.thumb}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function ProjectsScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['common-user-projects'],
    queryFn: () => userMobileService.getProjects({ limit: 100 }),
    retry: 1,
  });

  const projects = useMemo(
    () => (Array.isArray(data) ? data : data?.items || []),
    [data]
  );

  const filteredProjects = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return projects.filter((p) => {
      return (
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    });
  }, [projects, searchText]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
        <Text style={styles.loadingText}>Loading active projects...</Text>
      </View>
    );
  }

  if (isError) {
    const status = error?.response?.status;
    const isNetwork = !error?.response;
    const errorTitle = isNetwork
      ? 'Network Connection Error'
      : status === 401
      ? 'Session Expired'
      : 'Unable to Load Projects';
    const errorMessage = isNetwork
      ? 'Cannot reach the Pocket Money backend. Check your connection and try again.'
      : error?.response?.data?.message || error?.message || 'Server error while fetching projects.';

    return (
      <View style={styles.center}>
        <AlertCircle size={36} color={COLORS.danger} />
        <Text style={styles.errorTitle}>{errorTitle}</Text>
        <Text style={styles.errorDesc}>{errorMessage}</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 14, minWidth: 140 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Search size={17} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search active projects..."
          placeholderTextColor={COLORS.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <FlatList
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        data={filteredProjects}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Briefcase size={28} color={COLORS.navy} />
            </View>
            <Text style={styles.emptyTitle}>
              {projects.length === 0 ? 'No Active Projects Available' : 'No Matching Projects'}
            </Text>
            <Text style={styles.emptyDesc}>
              {projects.length === 0
                ? 'There are currently no active referral projects published. Pull down or tap Refresh to check again.'
                : 'Try clearing your search filter.'}
            </Text>
            <SecondaryButton
              title={projects.length === 0 ? 'Refresh' : 'Clear Search'}
              onPress={() => {
                if (projects.length === 0) refetch();
                else setSearchText('');
              }}
              style={{ marginTop: 14 }}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <ProjectThumbnail uri={item.imageUrl} />
              <View style={{ flex: 1 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cat} numberOfLines={1}>
                    {item.categoryId?.name || 'Category'}
                  </Text>
                  <StatusBadge status={item.status} />
                </View>
                <Text style={styles.name}>{item.name}</Text>
                {item.effectiveReward ? (
                  <Text style={styles.reward}>
                    Reward: ₹{item.effectiveReward.amount} ({item.effectiveReward.rewardType || 'FIXED'})
                  </Text>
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
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16, paddingTop: 12 },
  center: { flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { marginTop: 12, fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  errorTitle: { marginTop: 12, fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  errorDesc: { marginTop: 6, fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  filterRow: { maxHeight: 40, marginBottom: 8 },
  subFilterRow: { maxHeight: 34, marginBottom: 10 },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  pillTextActive: { color: COLORS.white },
  subPill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subPillActive: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  subPillText: { fontSize: 11, fontWeight: '600', color: COLORS.navy },
  subPillTextActive: { color: COLORS.white },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 24,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  emptyDesc: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  thumb: { width: 52, height: 52, borderRadius: RADIUS.md, backgroundColor: COLORS.bg },
  thumbFallback: { width: 52, height: 52, borderRadius: RADIUS.md, backgroundColor: COLORS.mint, alignItems: 'center', justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cat: { fontSize: 11, fontWeight: '700', color: COLORS.blue, flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  reward: { fontSize: 13, fontWeight: '800', color: COLORS.success, marginTop: 4 },
  desc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 10, lineHeight: 18 },
  elig: { fontSize: 11, color: COLORS.navy, marginTop: 6, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  detailsBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingVertical: 9, alignItems: 'center' },
  detailsText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  referBtn: { flex: 1, backgroundColor: COLORS.yellow, borderRadius: RADIUS.sm, paddingVertical: 9, alignItems: 'center' },
  referText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
});
