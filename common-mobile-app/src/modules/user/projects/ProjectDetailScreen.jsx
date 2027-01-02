import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { useAuth } from '../../../context/AuthContext';
import { PrimaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';
const COLORS = { ...USER_COLORS, navy: USER_COLORS.primary, blue: USER_COLORS.blue, yellow: USER_COLORS.accent, mint: USER_COLORS.infoBg };
const RADIUS = USER_RADIUS;

export default function ProjectDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { isAuthenticated, setPendingIntent } = useAuth();
  const { data: project, isLoading, isError, refetch } = useQuery({
    queryKey: ['common-user-project-detail', id],
    queryFn: () => userMobileService.getProjectById(id),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load project details.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cat}>{project.categoryId?.name}</Text>
          <StatusBadge status={project.status} />
        </View>
        <Text style={styles.name}>{project.name}</Text>
        {project.effectiveReward && (
          <View style={styles.rewardBox}>
            <Text style={styles.rewardLabel}>Applicable Reward</Text>
            <Text style={styles.rewardVal}>₹{project.effectiveReward.amount}</Text>
          </View>
        )}
        {project.description ? <Text style={styles.desc}>{project.description}</Text> : null}
      </View>

      {project.eligibilityConditions ? (
        <View style={styles.card}>
          <Text style={styles.secTitle}>Eligibility Criteria</Text>
          <Text style={styles.body}>{project.eligibilityConditions}</Text>
        </View>
      ) : null}

      {project.termsAndConditions ? (
        <View style={styles.card}>
          <Text style={styles.secTitle}>Terms & Conditions</Text>
          <Text style={styles.body}>{project.termsAndConditions}</Text>
        </View>
      ) : null}

      {(project.startDate || project.endDate) ? (
        <View style={styles.card}>
          <Text style={styles.secTitle}>Project Validity</Text>
          <Text style={styles.body}>
            {project.startDate ? `From: ${new Date(project.startDate).toLocaleDateString('en-IN')}` : ''}
            {project.startDate && project.endDate ? '  •  ' : ''}
            {project.endDate ? `Until: ${new Date(project.endDate).toLocaleDateString('en-IN')}` : ''}
          </Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.secTitle}>Required Lead Information</Text>
        <Text style={styles.body}>
          Standard customer contact & consent details
          {project.customForm?.length
            ? ` + ${project.customForm.length} project-specific field(s): ${project.customForm.map((f) => f.label).join(', ')}`
            : '.'}
        </Text>
      </View>

      {project.status === 'Active' && (
        <PrimaryButton
          title="Refer Now"
          onPress={() => {
            if (!isAuthenticated) {
              setPendingIntent({
                action: 'REFER',
                projectId: project._id,
                projectName: project.name,
              });
              navigation.navigate('Auth');
              return;
            }
            navigation.navigate('SubmitLead', { projectId: project._id, projectName: project.name });
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  err: { color: COLORS.danger, marginBottom: 12 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontSize: 12, fontWeight: '600', color: COLORS.blue },
  name: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, marginTop: 6 },
  rewardBox: { backgroundColor: COLORS.mint, borderRadius: RADIUS.md, padding: 12, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rewardLabel: { fontSize: 12, fontWeight: '600', color: COLORS.navy },
  rewardVal: { fontSize: 20, fontWeight: '800', color: COLORS.success },
  desc: { fontSize: 14, color: COLORS.textSecondary, marginTop: 12, lineHeight: 20 },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  body: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
});
