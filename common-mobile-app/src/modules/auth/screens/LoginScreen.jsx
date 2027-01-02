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
import { Mail, Smartphone, Sparkles } from 'lucide-react-native';
import { useAuth } from '../../../context/AuthContext';
import { authService } from '../../../services/authService';
import BrandLogo from '../../../components/common/BrandLogo';
import { EarnInput, EarnPasswordInput, EarnPrimaryButton } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

function normalizeTenDigit(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 10);
}

export default function LoginScreen({ navigation }) {
  const { login, setAuthenticatedUser } = useAuth();
  const [authTab, setAuthTab] = useState('otp'); // 'otp' | 'email'
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  // Mobile OTP state
  const [mobile, setMobile] = useState('');
  const [otpStep, setOtpStep] = useState('phone');
  const [otp, setOtp] = useState('');
  const [maskedMobile, setMaskedMobile] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Email Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Forgot Password state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState('request');
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotMasked, setForgotMasked] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const switchTab = (tab) => {
    setAuthTab(tab);
    setError('');
    setInfo('');
  };

  const handleSendOtp = async () => {
    setError('');
    setInfo('');
    const digits = normalizeTenDigit(mobile);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.sendLoginOtp({ mobile: `+91${digits}` });
      setMaskedMobile(res?.maskedMobile || `+91 ******${digits.slice(-4)}`);
      setCooldown(Number(res?.cooldownSeconds) || 60);
      setOtpStep('verify');
      setInfo(
        res?.demoOtp
          ? `Demo OTP (Testing Mode): ${res.demoOtp}`
          : 'If this mobile number is registered, a 6-digit OTP has been sent.'
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    setInfo('');
    const digits = normalizeTenDigit(mobile);
    const cleanOtp = String(otp || '').replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setLoading(true);
    try {
      const loggedInUser = await authService.verifyLoginOtp({
        mobile: `+91${digits}`,
        otp: cleanOtp,
      });
      setAuthenticatedUser(loggedInUser);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    setError('');
    setInfo('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your registered email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setLoading(true);
    try {
      await login({ identifier: cleanEmail, password });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSend = async () => {
    setError('');
    setInfo('');
    if (!forgotIdentifier.trim()) {
      setError('Enter your registered email or 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ identifier: forgotIdentifier.trim() });
      setForgotMasked(res?.maskedMobile || 'registered mobile');
      setForgotStep('reset');
      setInfo(
        res?.demoOtp
          ? `Demo OTP (Testing Mode): ${res.demoOtp}`
          : 'If a matching account exists, a password reset OTP has been sent.'
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to send reset OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotReset = async () => {
    setError('');
    setInfo('');
    if (forgotOtp.replace(/\D/g, '').length !== 6) {
      setError('Enter the 6-digit reset OTP.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({
        identifier: forgotIdentifier.trim(),
        otp: forgotOtp.replace(/\D/g, ''),
        newPassword,
        confirmPassword,
      });
      setForgotOpen(false);
      setForgotStep('request');
      setForgotOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setAuthTab('email');
      setInfo('Password reset successful. Sign in with your new password.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.brandBanner}>
            <BrandLogo darkBackground width={192} height={34} />
            <View style={styles.tagPill}>
              <Sparkles size={13} color="#FFC900" />
              <Text style={styles.bannerTag}>POCKET MONEY • REFER &amp; EARN</Text>
            </View>
          </View>

          <View style={styles.card}>
            {forgotOpen ? (
              <>
                <TouchableOpacity
                  onPress={() => {
                    setForgotOpen(false);
                    setError('');
                    setInfo('');
                  }}
                >
                  <Text style={styles.linkText}>← Back to Sign In</Text>
                </TouchableOpacity>
                <Text style={[styles.title, { marginTop: 10 }]}>Reset Password</Text>
                <Text style={styles.subtitle}>Verify via OTP sent to your registered mobile</Text>

                {error ? <Text style={styles.error}>{error}</Text> : null}
                {info ? <Text style={styles.info}>{info}</Text> : null}

                {forgotStep === 'request' ? (
                  <>
                    <EarnInput
                      label="Registered Email or Mobile"
                      required
                      placeholder="partner@example.com or 9876543210"
                      autoCapitalize="none"
                      value={forgotIdentifier}
                      onChangeText={setForgotIdentifier}
                    />
                    <EarnPrimaryButton title="Send Reset OTP" loading={loading} onPress={handleForgotSend} />
                  </>
                ) : (
                  <>
                    <Text style={styles.helperText}>OTP sent to {forgotMasked}</Text>
                    <EarnInput
                      label="6-Digit OTP"
                      required
                      placeholder="000000"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={forgotOtp}
                      onChangeText={(val) => setForgotOtp(val.replace(/\D/g, '').slice(0, 6))}
                    />
                    <EarnPasswordInput
                      label="New Password"
                      required
                      placeholder="Minimum 8 characters"
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />
                    <EarnPasswordInput
                      label="Confirm Password"
                      required
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    <EarnPrimaryButton title="Reset Password" loading={loading} onPress={handleForgotReset} />
                  </>
                )}
              </>
            ) : (
              <>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>Sign in with your Partner or Manager account</Text>

                <View style={styles.tabRow}>
                  <TouchableOpacity
                    style={[styles.tabBtn, authTab === 'otp' && styles.tabBtnActive]}
                    onPress={() => switchTab('otp')}
                  >
                    <Smartphone size={14} color={authTab === 'otp' ? '#FFFFFF' : USER_COLORS.textSecondary} />
                    <Text style={[styles.tabText, authTab === 'otp' && styles.tabTextActive]}>
                      Mobile OTP
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.tabBtn, authTab === 'email' && styles.tabBtnActive]}
                    onPress={() => switchTab('email')}
                  >
                    <Mail size={14} color={authTab === 'email' ? '#FFFFFF' : USER_COLORS.textSecondary} />
                    <Text style={[styles.tabText, authTab === 'email' && styles.tabTextActive]}>
                      Email Login
                    </Text>
                  </TouchableOpacity>
                </View>

                {error ? <Text style={styles.error}>{error}</Text> : null}
                {info ? <Text style={styles.info}>{info}</Text> : null}

                {authTab === 'otp' ? (
                  otpStep === 'phone' ? (
                    <>
                      <EarnInput
                        label="Registered Mobile (+91)"
                        required
                        placeholder="10-digit mobile number"
                        keyboardType="phone-pad"
                        maxLength={10}
                        value={mobile}
                        onChangeText={(val) => setMobile(normalizeTenDigit(val))}
                      />
                      <EarnPrimaryButton
                        title="Send OTP"
                        loading={loading}
                        onPress={handleSendOtp}
                        style={{ marginTop: 4 }}
                      />
                    </>
                  ) : (
                    <>
                      <View style={styles.otpHeader}>
                        <Text style={styles.helperText}>OTP sent to {maskedMobile}</Text>
                        <TouchableOpacity
                          onPress={() => {
                            setOtpStep('phone');
                            setOtp('');
                            setError('');
                            setInfo('');
                          }}
                        >
                          <Text style={styles.linkText}>Change Mobile</Text>
                        </TouchableOpacity>
                      </View>
                      <EarnInput
                        label="6-Digit OTP"
                        required
                        placeholder="••••••"
                        keyboardType="number-pad"
                        textContentType="oneTimeCode"
                        autoComplete="sms-otp"
                        maxLength={6}
                        value={otp}
                        onChangeText={(val) => setOtp(val.replace(/\D/g, '').slice(0, 6))}
                      />
                      <EarnPrimaryButton
                        title="Verify OTP & Sign In"
                        loading={loading}
                        onPress={handleVerifyOtp}
                        style={{ marginTop: 4 }}
                      />
                      {cooldown > 0 ? (
                        <Text style={styles.cooldownText}>Resend OTP in {cooldown}s</Text>
                      ) : (
                        <TouchableOpacity style={styles.resendBtn} onPress={handleSendOtp} disabled={loading}>
                          <Text style={styles.linkText}>Resend OTP</Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )
                ) : (
                  <>
                    <EarnInput
                      label="Registered Email Address"
                      required
                      placeholder="partner@example.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                    />

                    <EarnPasswordInput
                      label="Password"
                      required
                      placeholder="Enter password"
                      value={password}
                      onChangeText={setPassword}
                    />

                    <TouchableOpacity
                      style={styles.forgotRow}
                      onPress={() => {
                        setForgotOpen(true);
                        setForgotStep('request');
                        setForgotIdentifier(email);
                        setError('');
                        setInfo('');
                      }}
                    >
                      <Text style={styles.linkText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <EarnPrimaryButton
                      title="Sign In"
                      loading={loading}
                      onPress={handleEmailLogin}
                      style={{ marginTop: 4 }}
                    />
                  </>
                )}

                <TouchableOpacity style={styles.registerLink} onPress={() => navigation.navigate('Register')}>
                  <Text style={styles.registerLinkText}>New Partner? Create User Account →</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: USER_COLORS.primary },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  brandBanner: { alignItems: 'center', marginBottom: 22 },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    backgroundColor: 'rgba(255, 201, 0, 0.16)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  bannerTag: { color: '#FFC900', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  card: { backgroundColor: USER_COLORS.surface, borderRadius: USER_RADIUS.xl, padding: 22 },
  title: { fontSize: 22, fontWeight: '800', color: USER_COLORS.textPrimary },
  subtitle: { fontSize: 13, color: USER_COLORS.textSecondary, marginTop: 4, marginBottom: 14 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: USER_RADIUS.md,
    padding: 4,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: USER_RADIUS.sm,
  },
  tabBtnActive: { backgroundColor: USER_COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  error: {
    color: USER_COLORS.danger,
    backgroundColor: USER_COLORS.dangerBg,
    padding: 10,
    borderRadius: USER_RADIUS.sm,
    marginBottom: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  info: {
    color: '#065F46',
    backgroundColor: '#D1FAE5',
    padding: 10,
    borderRadius: USER_RADIUS.sm,
    marginBottom: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  otpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  helperText: { fontSize: 12, fontWeight: '600', color: USER_COLORS.textSecondary, marginBottom: 6 },
  linkText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.blue },
  forgotRow: { alignSelf: 'flex-end', marginBottom: 8, marginTop: -4 },
  cooldownText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: USER_COLORS.textSecondary,
    marginTop: 12,
  },
  resendBtn: { alignItems: 'center', marginTop: 12 },
  registerLink: { marginTop: 16, alignItems: 'center' },
  registerLinkText: { fontSize: 13, fontWeight: '700', color: USER_COLORS.blue },
});
