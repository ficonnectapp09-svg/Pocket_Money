import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react-native';
import { managerMobileService } from '../services/mobileApi';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../../theme/tokens';
import { MGR_COLORS, MGR_RADIUS } from '../../../../theme/managerTokens';

const INFO_CHECKLIST = [
  'Customer information clarification',
  'Missing contact details',
  'Missing documents',
  'Incorrect information',
  'Other',
];

const DUPLICATE_REASONS = [
  'Customer mobile number already exists',
  'Lead already submitted',
  'Duplicate referral',
  'Same customer under another eligible record',
  'Other',
];

export default function LeadDetailVerifyScreen({ route }) {
  const { id } = route.params;
  const qc = useQueryClient();
  const [remarks, setRemarks] = useState('');

  // Request Additional Information Modal state
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoSelectedTag, setInfoSelectedTag] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [infoError, setInfoError] = useState('');

  // Mark Duplicate Modal state
  const [dupModalOpen, setDupModalOpen] = useState(false);
  const [dupSelectedTag, setDupSelectedTag] = useState('');
  const [dupReason, setDupReason] = useState('');
  const [dupError, setDupError] = useState('');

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
    mutationFn: (message) => managerMobileService.requestInfo(id, { message }),
    onSuccess: () => {
      setInfoModalOpen(false);
      setInfoMessage('');
      setInfoSelectedTag('');
      setInfoError('');
      invalidate();
      Alert.alert('Requested', 'Additional information request sent to the referring user.');
    },
    onError: (err) => setInfoError(err.response?.data?.message || 'Request failed'),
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
    mutationFn: (duplicateReason) => managerMobileService.markDuplicate(id, { duplicateReason }),
    onSuccess: () => {
      setDupModalOpen(false);
      setDupReason('');
      setDupSelectedTag('');
      setDupError('');
      invalidate();
      Alert.alert('Marked Duplicate', 'Lead marked as duplicate and reason recorded.');
    },
    onError: (err) => setDupError(err.response?.data?.message || 'Failed to mark duplicate'),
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

  const openInfoModal = () => {
    setInfoError('');
    setInfoSelectedTag('');
    setInfoMessage(remarks.trim());
    setInfoModalOpen(true);
  };

  const openDupModal = () => {
    setDupError('');
    setDupSelectedTag('');
    setDupReason(remarks.trim());
    setDupModalOpen(true);
  };

  const submitInfoRequest = () => {
    const combined =
      infoSelectedTag && infoMessage.trim()
        ? `${infoSelectedTag}: ${infoMessage.trim()}`
        : infoMessage.trim() || infoSelectedTag;
    if (!combined || combined.length < 5) {
      setInfoError('Please provide at least 5 characters describing the required information.');
      return;
    }
    setInfoError('');
    requestInfoMutation.mutate(combined);
  };

  const submitDuplicate = () => {
    const combined =
      dupSelectedTag && dupReason.trim()
        ? `${dupSelectedTag}: ${dupReason.trim()}`
        : dupReason.trim() || dupSelectedTag;
    if (!combined || combined.length < 3) {
      setDupError('Duplicate reason is mandatory (at least 3 characters).');
      return;
    }
    setDupError('');
    dupMutation.mutate(combined);
  };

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

      {/* DUPLICATE / REMARKS SUMMARY */}
      {(lead.duplicateReason || lead.publicRemarks) && (
        <View style={styles.card}>
          <Text style={styles.section}>Review &amp; Decision Details</Text>
          {lead.duplicateReason ? (
            <View style={styles.alertBox}>
              <Text style={styles.alertLabel}>Duplicate Reason</Text>
              <Text style={styles.alertBody}>{lead.duplicateReason}</Text>
            </View>
          ) : null}
          {lead.publicRemarks ? (
            <Text style={styles.meta}>Public Remarks: {lead.publicRemarks}</Text>
          ) : null}
          {lead.verifiedAt ? (
            <Text style={styles.meta}>Reviewed: {new Date(lead.verifiedAt).toLocaleString('en-IN')}</Text>
          ) : null}
        </View>
      )}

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
            <Text style={styles.meta}>Submitted: {new Date(lead.createdAt).toLocaleString('en-IN')}</Text>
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
            placeholder="Enter approval remarks or rejection reason..."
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
            title="Request Additional Information"
            disabled={busy}
            style={{ marginTop: 8 }}
            onPress={openInfoModal}
          />

          <SecondaryButton
            title="Mark as Duplicate"
            disabled={busy}
            style={{ marginTop: 8 }}
            onPress={openDupModal}
          />

          <TouchableOpacity
            style={styles.rejectBtn}
            disabled={busy}
            onPress={() => {
              if (remarks.trim().length < 3) {
                return Alert.alert('Required', 'Please enter a rejection reason (min 3 characters).');
              }
              return rejectMutation.mutate();
            }}
          >
            <Text style={styles.rejectText}>Reject Lead</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Review History */}
      {lead.statusHistory?.length ? (
        <View style={styles.card}>
          <Text style={styles.section}>Review History</Text>
          {lead.statusHistory.map((h, idx) => (
            <View key={idx} style={styles.histRow}>
              <Text style={styles.histStatus}>{h.status}</Text>
              {h.remarks ? <Text style={styles.histRemarks}>{h.remarks}</Text> : null}
              <Text style={styles.histTime}>{new Date(h.changedAt).toLocaleString('en-IN')}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* MODAL: REQUEST ADDITIONAL INFORMATION */}
      <Modal visible={infoModalOpen} animationType="slide" transparent onRequestClose={() => setInfoModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Request Additional Information</Text>
                <Text style={styles.modalSub}>
                  {lead.leadId} • {lead.customer?.fullName} • {lead.projectId?.name || 'Project'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setInfoModalOpen(false)} style={styles.closeBtn}>
                <X size={20} color={COLORS.navy} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Reason / Category (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {INFO_CHECKLIST.map((tag) => {
                  const active = infoSelectedTag === tag;
                  return (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setInfoSelectedTag(active ? '' : tag)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{tag}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={styles.fieldLabel}>What additional information is required? *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Explain clearly what information or documents are required from the referring user."
              placeholderTextColor={COLORS.textSecondary}
              multiline
              value={infoMessage}
              onChangeText={(v) => {
                setInfoMessage(v);
                if (infoError) setInfoError('');
              }}
            />

            {infoError ? <Text style={styles.modalErr}>{infoError}</Text> : null}

            <View style={styles.modalBtns}>
              <SecondaryButton
                title="Cancel"
                onPress={() => setInfoModalOpen(false)}
                disabled={requestInfoMutation.isPending}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title={requestInfoMutation.isPending ? 'Submitting...' : 'Submit Request'}
                onPress={submitInfoRequest}
                disabled={requestInfoMutation.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: MARK LEAD AS DUPLICATE */}
      <Modal visible={dupModalOpen} animationType="slide" transparent onRequestClose={() => setDupModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Mark Lead as Duplicate</Text>
                <Text style={styles.modalSub}>
                  {lead.leadId} • {lead.customer?.fullName} • {lead.projectId?.name || 'Project'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setDupModalOpen(false)} style={styles.closeBtn}>
                <X size={20} color={COLORS.navy} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Quick Reason (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {DUPLICATE_REASONS.map((tag) => {
                  const active = dupSelectedTag === tag;
                  return (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setDupSelectedTag(active ? '' : tag)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{tag}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={styles.fieldLabel}>Why is this lead considered a duplicate? *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Explain why this lead is a duplicate. Include the relevant matching information."
              placeholderTextColor={COLORS.textSecondary}
              multiline
              value={dupReason}
              onChangeText={(v) => {
                setDupReason(v);
                if (dupError) setDupError('');
              }}
            />

            {dupError ? <Text style={styles.modalErr}>{dupError}</Text> : null}

            <View style={styles.modalBtns}>
              <SecondaryButton
                title="Cancel"
                onPress={() => setDupModalOpen(false)}
                disabled={dupMutation.isPending}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title={dupMutation.isPending ? 'Confirming...' : 'Confirm Duplicate'}
                onPress={submitDuplicate}
                disabled={dupMutation.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: MGR_COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: MGR_COLORS.bg },
  errTitle: { fontSize: 16, fontWeight: '800', color: MGR_COLORS.danger },
  card: { backgroundColor: MGR_COLORS.surface, borderRadius: MGR_RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: MGR_COLORS.borderMuted },
  refCard: { backgroundColor: MGR_COLORS.accentSoft, borderRadius: MGR_RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: MGR_COLORS.border },
  refHeading: { fontSize: 11, fontWeight: '800', color: MGR_COLORS.primary, letterSpacing: 0.6, marginBottom: 6 },
  refName: { fontSize: 15, fontWeight: '800', color: MGR_COLORS.primary, marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 12, fontWeight: '700', color: MGR_COLORS.accent },
  name: { fontSize: 18, fontWeight: '800', color: MGR_COLORS.textPrimary, marginTop: 6 },
  meta: { fontSize: 13, color: MGR_COLORS.textSecondary, marginTop: 4 },
  section: { fontSize: 14, fontWeight: '700', color: MGR_COLORS.textPrimary, marginBottom: 10 },
  alertBox: { backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1, borderRadius: MGR_RADIUS.md, padding: 10, marginBottom: 8 },
  alertLabel: { fontSize: 11, fontWeight: '800', color: MGR_COLORS.danger, textTransform: 'uppercase' },
  alertBody: { fontSize: 13, color: MGR_COLORS.textPrimary, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    borderRadius: MGR_RADIUS.md,
    padding: 12,
    minHeight: 80,
    marginBottom: 12,
    textAlignVertical: 'top',
    color: MGR_COLORS.textPrimary,
    backgroundColor: MGR_COLORS.surfaceMuted,
  },
  rejectBtn: { marginTop: 10, backgroundColor: MGR_COLORS.dangerBg, borderRadius: MGR_RADIUS.md, paddingVertical: 12, alignItems: 'center' },
  rejectText: { fontSize: 14, fontWeight: '700', color: MGR_COLORS.danger },
  histRow: { borderTopWidth: 1, borderTopColor: MGR_COLORS.bg, paddingVertical: 8 },
  histStatus: { fontSize: 12, fontWeight: '700', color: MGR_COLORS.primary },
  histRemarks: { fontSize: 12, color: MGR_COLORS.textPrimary, marginTop: 2 },
  histTime: { fontSize: 11, color: MGR_COLORS.textSecondary, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(28, 25, 23, 0.55)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: MGR_COLORS.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14, gap: 8 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.primary },
  modalSub: { fontSize: 12, color: MGR_COLORS.textSecondary, marginTop: 2 },
  closeBtn: { padding: 4 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: MGR_COLORS.textPrimary, marginBottom: 6 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: MGR_COLORS.bg,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  chipActive: { backgroundColor: MGR_COLORS.accent, borderColor: MGR_COLORS.accent },
  chipText: { fontSize: 12, fontWeight: '600', color: MGR_COLORS.textSecondary },
  chipTextActive: { color: MGR_COLORS.white, fontWeight: '800' },
  modalInput: {
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    borderRadius: MGR_RADIUS.md,
    padding: 12,
    minHeight: 96,
    textAlignVertical: 'top',
    fontSize: 14,
    color: MGR_COLORS.textPrimary,
    backgroundColor: MGR_COLORS.surfaceMuted,
    marginBottom: 10,
  },
  modalErr: { fontSize: 12, fontWeight: '600', color: MGR_COLORS.danger, marginBottom: 10 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
