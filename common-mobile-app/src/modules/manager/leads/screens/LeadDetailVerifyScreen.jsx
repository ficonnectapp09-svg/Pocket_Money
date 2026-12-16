import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { managerMobileService } from '../services/mobileApi';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../../theme/tokens';

export default function LeadDetailVerifyScreen({ route }) {
  const { id } = route.params;
  const qc = useQueryClient();
  const [remarks, setRemarks] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['common-mgr-lead-detail', id],
    queryFn: () => managerMobileService.getLeadDetail(id),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['common-mgr-lead-detail', id] });
    qc.invalidateQueries({ queryKey: ['common-mgr-leads'] });
    qc.invalidateQueries({ queryKey: ['common-mgr-dashboard'] });
    qc.invalidateQueries({ queryKey: ['common-mgr-activity'] });
  };

  const startMutation = useMutation({
    mutationFn: () => managerMobileService.startVerification(id),
    onSuccess: () => {
      invalidate();
      Alert.alert('Verification Started', 'Lead moved to Under Verification.');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Failed to start verification'),
  });

  const approveMutation = useMutation({
    mutationFn: () =>
      managerMobileService.approveLead(id, {
        genuineCustomer: true,
        validContact: true,
        customerInterest: true,
        projectEligible: true,
        consentConfirmed: true,
        remarks: remarks.trim() || 'Verified via mobile',
      }),
    onSuccess: (res) => {
      invalidate();
      const rr = res?.rewardResult;
      const msg = rr?.credited
        ? `Lead approved and ₹${rr.amount} credited to the referring user's wallet (${rr.transactionId}).`
        : `Lead approved. Reward not credited: ${rr?.reason || 'No eligible reward snapshot.'}`;
      Alert.alert('Approved', msg);
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Approval failed'),
  });

  const requestInfoMutation = useMutation({
    mutationFn: () => managerMobileService.requestInfo(id, { message: remarks.trim() }),
    onSuccess: () => {
      setRemarks('');
      invalidate();
      Alert.alert('Requested', 'Additional information request sent to the referring user.');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Request failed'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => managerMobileService.rejectLead(id, { reason: remarks.trim() }),
    onSuccess: () => {
      invalidate();
      Alert.alert('Rejected', 'Lead has been rejected.');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Rejection failed'),
  });

  const dupMutation = useMutation({
    mutationFn: () => managerMobileService.markDuplicate(id, { duplicateReason: remarks.trim() }),
    onSuccess: () => {
      invalidate();
      Alert.alert('Marked Duplicate', 'Lead marked as duplicate.');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError || !data?.lead) {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Failed to load lead details</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12, paddingHorizontal: 24 }} />
      </View>
    );
  }

  const lead = data.lead;
  const referrer = lead.userId;
  const canStart = ['Submitted', 'Pending', 'Pending Assignment'].includes(lead.status);
  const canDecide = ['Pending', 'Pending Assignment', 'Under Verification', 'Additional Information Required'].includes(lead.status);
  const busy =
    startMutation.isPending ||
    approveMutation.isPending ||
    requestInfoMutation.isPending ||
    rejectMutation.isPending ||
    dupMutation.isPending;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.id}>{lead.leadId}</Text>
          <StatusBadge status={lead.status} />
        </View>
        <Text style={styles.name}>{lead.customer?.fullName}</Text>
        <Text style={styles.meta}>Mobile: {lead.customer?.mobile}</Text>
        {lead.customer?.email ? <Text style={styles.meta}>Email: {lead.customer.email}</Text> : null}
        <Text style={styles.meta}>
          Location: {lead.customer?.city}, {lead.customer?.district}, {lead.customer?.state} - {lead.customer?.pincode}
        </Text>
        <Text style={styles.meta}>Project: {lead.projectId?.name || '—'}</Text>
        <Text style={styles.meta}>Reward: ₹{lead.rewardSnapshot?.amount ?? 0}</Text>
        <Text style={styles.meta}>Consent: {lead.consent?.obtained ? 'Confirmed' : 'Missing'}</Text>
      </View>

      {/* REFERRAL INFORMATION */}
      <View style={styles.refCard}>
        <Text style={styles.refHeading}>REFERRAL INFORMATION</Text>
        {referrer ? (
          <>
            <Text style={styles.refName}>Referred By: {referrer.fullName}</Text>
            <Text style={styles.meta}>User ID: {referrer.userId || '—'}</Text>
            <Text style={styles.meta}>Mobile: {referrer.mobile || '—'}</Text>
            <Text style={styles.meta}>Email: {referrer.email || '—'}</Text>
            <Text style={styles.meta}>Referral Code: {referrer.ownReferralCode || '—'}</Text>
            <Text style={styles.meta}>
              Submitted: {new Date(lead.createdAt).toLocaleString('en-IN')}
            </Text>
          </>
        ) : (
          <Text style={styles.meta}>Legacy / Unattributed Referral (no referrer recorded).</Text>
        )}
      </View>

      {canDecide && (
        <View style={styles.card}>
          <Text style={styles.section}>Verification Actions</Text>
          {canStart && (
            <SecondaryButton
              title={startMutation.isPending ? 'Starting...' : 'Start Verification'}
              disabled={busy}
              onPress={() => startMutation.mutate()}
              style={{ marginBottom: 12 }}
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Enter verification remarks, info request, or rejection reason..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            value={remarks}
            onChangeText={setRemarks}
          />

          <PrimaryButton
            title={approveMutation.isPending ? 'Approving...' : 'Approve Lead'}
            disabled={busy}
            onPress={() => approveMutation.mutate()}
          />

          <SecondaryButton
            title={requestInfoMutation.isPending ? 'Sending...' : 'Request Additional Info'}
            disabled={busy}
            style={{ marginTop: 8 }}
            onPress={() => {
              if (!remarks.trim()) return Alert.alert('Required', 'Please describe the required information.');
              return requestInfoMutation.mutate();
            }}
          />

          <SecondaryButton
            title={dupMutation.isPending ? 'Updating...' : 'Mark Duplicate'}
            disabled={busy}
            style={{ marginTop: 8 }}
            onPress={() => {
              if (!remarks.trim()) return Alert.alert('Required', 'Please enter a duplicate reason.');
              return dupMutation.mutate();
            }}
          />

          <TouchableOpacity
            style={styles.rejectBtn}
            disabled={busy}
            onPress={() => {
              if (!remarks.trim()) return Alert.alert('Required', 'Please enter a rejection reason.');
              return rejectMutation.mutate();
            }}
          >
            <Text style={styles.rejectText}>Reject Lead</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  errTitle: { fontSize: 16, fontWeight: '800', color: COLORS.danger },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  refCard: { backgroundColor: COLORS.mint, borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  refHeading: { fontSize: 11, fontWeight: '800', color: COLORS.navy, letterSpacing: 0.6, marginBottom: 6 },
  refName: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginTop: 6 },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  section: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, minHeight: 80, marginBottom: 12, textAlignVertical: 'top', color: COLORS.textPrimary },
  rejectBtn: { marginTop: 10, backgroundColor: COLORS.dangerBg, borderRadius: RADIUS.md, paddingVertical: 12, alignItems: 'center' },
  rejectText: { fontSize: 14, fontWeight: '700', color: COLORS.danger },
});
