import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { authService } from '../../../services/authService';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import { PrimaryButton, SecondaryButton } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

export default function RegisterScreen({ navigation }) {
  const { setAuthenticatedUser } = useAuth();
  const [step, setStep] = useState('REGISTER');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

    setLoading(true);
    try {
      const res = await authService.sendRegisterOtp({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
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
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.brandBanner}>
          <BrandLogo darkBackground width={180} height={32} />
          <Text style={styles.bannerTag}>Partner Registration • Refer. Connect. Earn.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>
            {step === 'REGISTER' ? 'Create User Account' : 'Verify Mobile OTP'}
          </Text>
          <Text style={styles.subtitle}>
            {step === 'REGISTER'
              ? 'Register with your Full Name and Mobile Number'
              : `Enter the 6-digit OTP sent to ${mobile}`}
          </Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {step === 'REGISTER' ? (
            <>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                value={fullName}
                onChangeText={setFullName}
              />

              <Text style={styles.label}>Mobile Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="10-digit Indian mobile"
                keyboardType="phone-pad"
                maxLength={10}
                value={mobile}
                onChangeText={setMobile}
              />

              <PrimaryButton
                title={loading ? 'Sending OTP...' : 'Send OTP'}
                onPress={handleSendOtp}
                disabled={loading}
                style={{ marginTop: 8 }}
              />
            </>
          ) : (
            <>
              {mockOtp ? (
                <TouchableOpacity
                  style={styles.mockOtpBox}
                  onPress={() => setOtp(mockOtp)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.mockOtpText}>Mock OTP: {mockOtp}</Text>
                  <Text style={styles.mockOtpHint}>Tap to auto-fill</Text>
                </TouchableOpacity>
              ) : null}
              <Text style={styles.label}>6-Digit OTP *</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                placeholder="••••••"
                keyboardType="numeric"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
              />
              <PrimaryButton
                title={loading ? 'Verifying...' : 'Verify OTP & Continue'}
                onPress={handleVerifyOtp}
                disabled={loading}
                style={{ marginTop: 8 }}
              />
              <View style={styles.otpFooter}>
                <TouchableOpacity onPress={() => setStep('REGISTER')}>
                  <Text style={styles.linkText}>Change Mobile</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={cooldown > 0 || loading} onPress={handleSendOtp}>
                  <Text style={[styles.linkText, (cooldown > 0 || loading) && { color: COLORS.textSecondary }]}>
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <SecondaryButton
            title="Already have an account? Sign In"
            onPress={() => navigation.navigate('Login')}
            style={{ marginTop: 16 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.navy, justifyContent: 'center' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  brandBanner: { alignItems: 'center', marginBottom: 20 },
  bannerTag: { color: COLORS.yellow, fontSize: 12, fontWeight: '600', marginTop: 6 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 22 },
  title: { fontSize: 21, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 16 },
  error: { color: COLORS.danger, backgroundColor: COLORS.dangerBg, padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 12, fontWeight: '600' },
  mockOtpBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  mockOtpText: { fontSize: 14, fontWeight: '800', color: COLORS.navy, letterSpacing: 1.5 },
  mockOtpHint: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 14,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.bg,
  },
  otpInput: { textAlign: 'center', fontSize: 20, fontWeight: '800', letterSpacing: 8 },
  otpFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  linkText: { fontSize: 13, fontWeight: '700', color: COLORS.blue },
});
