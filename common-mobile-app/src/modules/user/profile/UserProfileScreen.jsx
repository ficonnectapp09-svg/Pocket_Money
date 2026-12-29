import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Landmark,
  Lock,
  LogOut,
  Share2,
  Wallet,
} from 'lucide-react-native';
import { useAuth } from '../../../context/AuthContext';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS, SPACING } from '../../../theme/tokens';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

function maskAccountNumber(acc) {
  if (!acc) return 'Not added';
  const str = String(acc);
  if (str.length <= 4) return str;
  return `•••• ${str.slice(-4)}`;
}

export default function UserProfileScreen({ navigation }) {
  const { user: authUser, logout } = useAuth();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [termsVisible, setTermsVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    state: '',
    district: '',
    city: '',
    pincode: '',
  });

  const { data: profile, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-profile'],
    queryFn: userMobileService.getProfile,
  });

  const termsQuery = useQuery({
    queryKey: ['active-terms'],
    queryFn: userMobileService.getActiveTerms,
    enabled: termsVisible,
  });

  const changePasswordMutation = useMutation({
    mutationFn: userMobileService.changePassword,
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Success', 'Your password has been updated.');
    },
    onError: (err) => {
      Alert.alert('Password Update Failed', err?.response?.data?.message || 'Unable to update password.');
    },
  });

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Validation Error', 'Please enter both current and new password.');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Validation Error', 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Validation Error', 'New passwords do not match.');
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  const u = profile || authUser || {};

  useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName || '',
        state: profile.state || '',
        district: profile.district || '',
        city: profile.city || '',
        pincode: profile.pincode || '',
      });
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: userMobileService.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['common-user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      setEditing(false);
      Alert.alert('Profile Updated', 'Your profile details have been saved.');
    },
    onError: (err) => {
      Alert.alert('Update Failed', err?.response?.data?.message || 'Unable to save profile');
    },
  });

  const handleSave = () => {
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      Alert.alert('Validation Error', 'Full name must be at least 2 characters.');
      return;
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      Alert.alert('Validation Error', 'Pincode must be 6 digits.');
      return;
    }
    updateMutation.mutate({
      fullName: form.fullName.trim(),
      state: form.state.trim(),
      district: form.district.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
    });
  };

  const handleShareReferral = async () => {
    const code = u.ownReferralCode || u.userId;
    if (!code) return;
    try {
      await Share.share({
        message: `Join Pocket Money by Forge India Connect using my Referral ID: ${code}`,
      });
    } catch {
      // cancelled
    }
  };

  const initials = String(u.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (isLoading && !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      {isError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>Showing cached info. Pull down to refresh.</Text>
        </View>
      )}

      {/* Profile Header */}
      <View style={styles.heroCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{u.fullName || 'User'}</Text>
            <StatusBadge status={u.status || 'ACTIVE'} />
          </View>
          <Text style={styles.meta}>ID: {u.userId || '—'}</Text>
          <Text style={styles.meta}>{u.mobile} • {u.email}</Text>
        </View>
      </View>

      {/* Referral Card */}
      <View style={styles.referralCard}>
        <View>
          <Text style={styles.refLabel}>YOUR REFERRAL CODE</Text>
          <Text style={styles.refCode}>{u.ownReferralCode || u.userId || '—'}</Text>
        </View>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShareReferral}>
          <Share2 color={COLORS.navy} size={16} />
          <Text style={styles.shareBtnText}>Share</Text>
        </TouchableOpacity>
      </View>

      {/* Basic & Address Details */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Personal & Address Details</Text>
          {!editing && (
            <TouchableOpacity style={styles.editChip} onPress={() => setEditing(true)}>
              <Edit3 color={COLORS.navy} size={14} />
              <Text style={styles.editChipText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {editing ? (
          <View>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={form.fullName}
              onChangeText={(v) => setForm((f) => ({ ...f, fullName: v }))}
            />
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>State</Text>
                <TextInput
                  style={styles.input}
                  value={form.state}
                  onChangeText={(v) => setForm((f) => ({ ...f, state: v }))}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>District</Text>
                <TextInput
                  style={styles.input}
                  value={form.district}
                  onChangeText={(v) => setForm((f) => ({ ...f, district: v }))}
                />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>City</Text>
                <TextInput
                  style={styles.input}
                  value={form.city}
                  onChangeText={(v) => setForm((f) => ({ ...f, city: v }))}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Pincode</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  maxLength={6}
                  value={form.pincode}
                  onChangeText={(v) => setForm((f) => ({ ...f, pincode: v }))}
                />
              </View>
            </View>
            <View style={styles.btnRow}>
              <SecondaryButton
                title="Cancel"
                onPress={() => setEditing(false)}
                disabled={updateMutation.isPending}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title={updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                onPress={handleSave}
                disabled={updateMutation.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <View style={styles.kvList}>
            <View style={styles.kvRow}>
              <Text style={styles.kvKey}>Mobile</Text>
              <Text style={styles.kvVal}>{u.mobile || '—'}</Text>
            </View>
            <View style={styles.kvRow}>
              <Text style={styles.kvKey}>Email</Text>
              <Text style={styles.kvVal}>{u.email || '—'}</Text>
            </View>
            <View style={styles.kvRow}>
              <Text style={styles.kvKey}>Location</Text>
              <Text style={styles.kvVal}>
                {[u.city, u.district, u.state].filter(Boolean).join(', ') || '—'}
              </Text>
            </View>
            <View style={styles.kvRow}>
              <Text style={styles.kvKey}>Pincode</Text>
              <Text style={styles.kvVal}>{u.pincode || '—'}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Bank & UPI Summary */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Bank & UPI Details</Text>
          <TouchableOpacity
            style={styles.editChip}
            onPress={() => navigation.navigate('BankDetails')}
          >
            <Landmark color={COLORS.navy} size={14} />
            <Text style={styles.editChipText}>Manage</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.kvList}>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Account Holder</Text>
            <Text style={styles.kvVal}>{u.bankDetails?.accountHolderName || 'Not set'}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Bank & Account</Text>
            <Text style={styles.kvVal}>
              {u.bankDetails?.bankName
                ? `${u.bankDetails.bankName} (${maskAccountNumber(u.bankDetails.accountNumber)})`
                : maskAccountNumber(u.bankDetails?.accountNumber)}
            </Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>IFSC Code</Text>
            <Text style={styles.kvVal}>{u.bankDetails?.ifscCode || '—'}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>UPI ID</Text>
            <Text style={styles.kvVal}>{u.bankDetails?.upiId || 'Not set'}</Text>
          </View>
        </View>
      </View>

      {/* Change Password */}
      <View style={styles.card}>
        <View style={styles.sectionHeaderRow}>
          <Lock color={COLORS.navy} size={18} />
          <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Security & Password</Text>
        </View>
        <Text style={styles.label}>Current Password</Text>
        <View style={styles.passwordInputRow}>
          <TextInput
            style={styles.passwordInput}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Enter current password"
            placeholderTextColor="#64748B"
            secureTextEntry={!showCurrentPassword}
          />
          <TouchableOpacity onPress={() => setShowCurrentPassword((v) => !v)} style={styles.eyeBtn}>
            {showCurrentPassword ? <EyeOff color="#64748B" size={18} /> : <Eye color="#64748B" size={18} />}
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>New Password</Text>
        <View style={styles.passwordInputRow}>
          <TextInput
            style={styles.passwordInput}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Minimum 8 characters"
            placeholderTextColor="#64748B"
            secureTextEntry={!showNewPassword}
          />
          <TouchableOpacity onPress={() => setShowNewPassword((v) => !v)} style={styles.eyeBtn}>
            {showNewPassword ? <EyeOff color="#64748B" size={18} /> : <Eye color="#64748B" size={18} />}
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Confirm New Password</Text>
        <TextInput
          style={[styles.input, { color: '#15263B' }]}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter new password"
          placeholderTextColor="#64748B"
          secureTextEntry
        />

        <PrimaryButton
          title={changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
          onPress={handleChangePassword}
          disabled={changePasswordMutation.isPending}
          style={{ marginTop: 14 }}
        />
      </View>

      {/* Quick Account Links */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account & Support</Text>
        {[
          { label: 'Wallet & Withdrawals', icon: Wallet, onPress: () => navigation.navigate('UserWallet') },
          { label: 'Notifications', icon: Bell, onPress: () => navigation.navigate('Notifications') },
          { label: 'Support & Help', icon: HelpCircle, onPress: () => navigation.navigate('Support') },
          { label: 'Terms & Conditions', icon: FileText, onPress: () => setTermsVisible(true) },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <TouchableOpacity key={item.label} style={styles.menuRow} onPress={item.onPress}>
              <View style={styles.menuLeft}>
                <Icon color={COLORS.navy} size={18} />
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <ChevronRight color={COLORS.textSecondary} size={18} />
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <LogOut color={COLORS.danger} size={18} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Terms Modal */}
      <Modal visible={termsVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.sectionTitle}>Terms & Conditions</Text>
            <ScrollView style={{ maxHeight: 360 }}>
              {termsQuery.isLoading ? (
                <ActivityIndicator color={COLORS.navy} style={{ marginVertical: 20 }} />
              ) : (
                <Text style={styles.termsBody}>
                  {termsQuery.data?.content ||
                    'All customer leads must be submitted with genuine details and prior customer consent. Rewards are credited only after Manager verification and backend eligibility checks.'}
                </Text>
              )}
            </ScrollView>
            <PrimaryButton title="Close" onPress={() => setTermsVisible(false)} style={{ marginTop: 14 }} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: USER_COLORS.bg },
  content: { padding: SPACING.md, paddingBottom: 34 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: USER_COLORS.bg },
  errorBanner: {
    backgroundColor: USER_COLORS.warningBg,
    borderRadius: USER_RADIUS.md,
    padding: 10,
    marginBottom: 10,
  },
  errorBannerText: { fontSize: 12, color: USER_COLORS.warning, fontWeight: '600' },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: USER_COLORS.primary,
    borderRadius: USER_RADIUS.xl,
    padding: 18,
    marginBottom: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: USER_COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: USER_COLORS.white },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.white, flex: 1 },
  meta: { fontSize: 12, color: '#CBD5E1', marginTop: 3 },
  referralCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.mint,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  refLabel: { fontSize: 10, fontWeight: '800', color: COLORS.blue, letterSpacing: 0.6 },
  refCode: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  shareBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  editChipText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  kvList: { gap: 8 },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  kvKey: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  kvVal: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '700', maxWidth: '62%', textAlign: 'right' },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginTop: 8, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.bg,
  },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  menuLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    marginTop: 4,
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: COLORS.danger },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 43, 80, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 20,
  },
  termsBody: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 20, marginTop: 10 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  passwordInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bg,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#15263B',
  },
  eyeBtn: { paddingHorizontal: 12, paddingVertical: 9 },
});
