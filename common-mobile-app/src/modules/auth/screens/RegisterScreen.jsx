import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { authService } from '../../../services/authService';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import { EarnInput, EarnPrimaryButton, EarnSecondaryButton } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function RegisterScreen({ navigation, route }) {
  const { setAuthenticatedUser } = useAuth();
  const initialRef = (route?.params?.ref || '').trim().toUpperCase();
  const [step, setStep] = useState('REGISTER');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [referralCode, setReferralCode] = useState(initialRef);
  const [teamInfo, setTeamInfo] = useState(null);
  const [teamConsent, setTeamConsent] = useState(false);
  const [otp, setOtp] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clean = referralCode.trim().toUpperCase();
    if (clean.length < 6) {
      setTeamInfo(null);
      return;
    }
    let active = true;
    authService
      .validateReferralCode(clean)
      .then((info) => {
        if (active) {
          setTeamInfo(info);
          setError('');
        }
      })
      .catch(() => {
        if (active) setTeamInfo(null);
      });
    return () => {
      active = false;
    };
  }, [referralCode]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async () => {
    setError('');
    if (fullName.trim().length < 2) {
      return setError('Full Name must be at least 2 characters.');
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return setError('Enter a valid 10-digit Indian mobile number starting with 6-9.');
    }
    const cleanCode = referralCode.trim().toUpperCase();
    if (cleanCode && !teamInfo) {
      return setError('Invalid or inactive referral code.');
    }
    if (cleanCode && !teamConsent) {
      return setError('Please acknowledge the team referral relationship to proceed.');
    }

    setLoading(true);
    try {
      const res = await authService.sendRegisterOtp({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        ...(cleanCode ? { referralCode: cleanCode, teamConsentAccepted: teamConsent } : {}),
      });
      setMockOtp(res?.mockOtp || '');
      setCooldown(res?.cooldownSeconds || 30);
      setStep('OTP');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    if (!/^\d{6}$/.test(otp.trim())) {
      return setError('Enter the 6-digit OTP.');
    }
    setLoading(true);
    try {
      const user = await authService.verifyRegisterOtp({
        mobile: mobile.trim(),
        otp: otp.trim(),
      });
      setAuthenticatedUser(user);
    } catch (err) {
      setError(err?.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.brandBanner}>
            <BrandLogo darkBackground width={180} height={32} />
            <Text style={styles.bannerTag}>Partner Onboarding • Pocket Money</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>{step === 'REGISTER' ? 'Create User Account' : 'Verify Mobile OTP'}</Text>
            <Text style={styles.subtitle}>
              {step === 'REGISTER'
                ? 'Register with your Full Name and Mobile Number'
                : `Enter the 6-digit OTP sent to ${mobile}`}
            </Text>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            {step === 'REGISTER' ? (
              <>
                <EarnInput
                  label="Full Name"
                  required
                  placeholder="Enter your full name"
                  value={fullName}
                  onChangeText={setFullName}
                />
                <EarnInput
                  label="Mobile Number"
                  required
                  placeholder="10-digit mobile number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={mobile}
                  onChangeText={setMobile}
                />
                <EarnInput
                  label="Referral Code (Optional)"
                  placeholder="e.g. PMXXXXXXXX"
                  autoCapitalize="characters"
                  value={referralCode}
                  onChangeText={setReferralCode}
                />
                {teamInfo ? (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setTeamConsent((v) => !v)}
                    style={{
                      backgroundColor: '#E0EFFF',
                      borderColor: '#003B8F',
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 12,
                      marginBottom: 12,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '800', color: '#08243D' }}>
                      Invited by: {teamInfo.teamOwnerName} ({teamInfo.referralCode})
                    </Text>
                    <Text style={{ fontSize: 11, color: '#1F2937', marginTop: 4 }}>
                      {teamConsent ? '[✓] ' : '[ ] '}I acknowledge joining {teamInfo.teamOwnerName}&apos;s team under the agreed reward-sharing arrangement.
                    </Text>
                  </TouchableOpacity>
                ) : null}
                <EarnPrimaryButton title="Send OTP" loading={loading} onPress={handleSendOtp} />
              </>
            ) : (
              <>
                {mockOtp ? (
                  <View style={styles.mockOtpBox}>
                    <Text style={styles.mockOtpText}>Verification OTP: {mockOtp}</Text>
                  </View>
                ) : null}

                <EarnInput
                  label="6-Digit OTP"
                  required
                  placeholder="Enter 6-digit OTP"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />

                <EarnPrimaryButton title="Verify & Create Account" loading={loading} onPress={handleVerifyOtp} />

                <View style={styles.otpActions}>
                  <EarnSecondaryButton
                    title={cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend OTP'}
                    disabled={cooldown > 0 || loading}
                    onPress={handleSendOtp}
                    style={{ flex: 1 }}
                  />
                  <EarnSecondaryButton
                    title="Change Number"
                    onPress={() => {
                      setStep('REGISTER');
                      setOtp('');
                    }}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}

            <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLinkText}>Already have an account? Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: USER_COLORS.primary },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  brandBanner: { alignItems: 'center', marginBottom: 20 },
  bannerTag: { color: '#FFC900', fontSize: 12, fontWeight: '700', marginTop: 6 },
  card: { backgroundColor: USER_COLORS.surface, borderRadius: USER_RADIUS.xl, padding: 22 },
  title: { fontSize: 22, fontWeight: '800', color: USER_COLORS.textPrimary },
  subtitle: { fontSize: 13, color: USER_COLORS.textSecondary, marginTop: 4, marginBottom: 18 },
  error: {
    color: USER_COLORS.danger,
    backgroundColor: USER_COLORS.dangerBg,
    padding: 10,
    borderRadius: USER_RADIUS.sm,
    marginBottom: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  mockOtpBox: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: USER_COLORS.accent,
    borderRadius: USER_RADIUS.md,
    padding: 12,
    marginBottom: 14,
    alignItems: 'center',
  },
  mockOtpText: { color: USER_COLORS.primary, fontSize: 15, fontWeight: '800', letterSpacing: 1 },
  otpActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  loginLink: { marginTop: 16, alignItems: 'center' },
  loginLinkText: { fontSize: 13, fontWeight: '700', color: USER_COLORS.blue },
});
