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
import { Mail, ShieldCheck, Smartphone } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import BrandLogo from '../../components/common/BrandLogo';
import {
  ExecutiveInput,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
} from '../../components/common/ExecutiveUI';
import { COLORS, RADIUS } from '../../theme/tokens';

function normalizeTenDigit(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 10);
}

export default function LoginScreen() {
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
          : 'If an authorized Super Admin account matches, a 6-digit OTP has been sent.'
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
      setError(err.response?.data?.message || err.message || 'Sign in failed');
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
          : 'If a matching Super Admin account exists, a reset OTP has been sent.'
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
          <View style={styles.brandHeader}>
            <BrandLogo darkBackground width={186} height={34} />
            <View style={styles.execBadge}>
              <ShieldCheck size={13} color="#93C5FD" />
              <Text style={styles.execBadgeText}>EXECUTIVE PRO CONSOLE</Text>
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
                    <ExecutiveInput
                      label="Registered Email or Mobile"
                      required
                      placeholder="admin@pocketmoney.in"
                      autoCapitalize="none"
                      value={forgotIdentifier}
                      onChangeText={setForgotIdentifier}
                    />
                    <PrimaryButton title="Send Reset OTP" loading={loading} onPress={handleForgotSend} />
                  </>
                ) : (
                  <>
                    <Text style={styles.helperText}>OTP sent to {forgotMasked}</Text>
                    <ExecutiveInput
                      label="6-Digit OTP"
                      required
                      placeholder="000000"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={forgotOtp}
                      onChangeText={(val) => setForgotOtp(val.replace(/\D/g, '').slice(0, 6))}
                    />
                    <PasswordInput
                      label="New Password"
                      required
                      placeholder="Minimum 8 characters"
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />
                    <PasswordInput
                      label="Confirm Password"
                      required
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    <PrimaryButton title="Reset Password" loading={loading} onPress={handleForgotReset} />
                  </>
                )}
              </>
            ) : (
              <>
                <Text style={styles.title}>Executive Sign In</Text>
                <Text style={styles.subtitle}>
                  Authorized Super Admin access for financial &amp; platform governance
                </Text>

                <View style={styles.tabRow}>
                  <TouchableOpacity
                    style={[styles.tabBtn, authTab === 'otp' && styles.tabBtnActive]}
                    onPress={() => switchTab('otp')}
                  >
                    <Smartphone size={14} color={authTab === 'otp' ? '#FFFFFF' : COLORS.textSecondary} />
                    <Text style={[styles.tabText, authTab === 'otp' && styles.tabTextActive]}>
                      Mobile OTP
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.tabBtn, authTab === 'email' && styles.tabBtnActive]}
                    onPress={() => switchTab('email')}
                  >
                    <Mail size={14} color={authTab === 'email' ? '#FFFFFF' : COLORS.textSecondary} />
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
                      <ExecutiveInput
                        label="Registered Mobile (+91)"
                        required
                        placeholder="10-digit mobile number"
                        keyboardType="phone-pad"
                        maxLength={10}
                        value={mobile}
                        onChangeText={(val) => setMobile(normalizeTenDigit(val))}
                      />
                      <PrimaryButton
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
                      <ExecutiveInput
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
                      <PrimaryButton
                        title="Verify OTP & Sign In"
                        loading={loading}
                        onPress={handleVerifyOtp}
                        style={{ marginTop: 4 }}
                      />
                      {cooldown > 0 ? (
                        <Text style={styles.cooldownText}>Resend OTP in {cooldown}s</Text>
                      ) : (
                        <SecondaryButton
                          title="Resend OTP"
                          onPress={handleSendOtp}
                          style={{ marginTop: 10 }}
                        />
                      )}
                    </>
                  )
                ) : (
                  <>
                    <ExecutiveInput
                      label="Registered Email Address"
                      required
                      placeholder="admin@pocketmoney.in"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                    />
                    <PasswordInput
                      label="Password"
                      required
                      placeholder="Enter executive password"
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
                    <PrimaryButton
                      title="Sign In to Console"
                      loading={loading}
                      onPress={handleEmailLogin}
                      style={{ marginTop: 6 }}
                    />
                  </>
                )}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.primary },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  brandHeader: { alignItems: 'center', marginBottom: 24 },
  execBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  execBadgeText: { fontSize: 11, fontWeight: '800', color: '#93C5FD', letterSpacing: 0.7 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 14 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: RADIUS.md,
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
    borderRadius: RADIUS.sm,
  },
  tabBtnActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  error: {
    color: COLORS.danger,
    backgroundColor: COLORS.dangerBg,
    padding: 10,
    borderRadius: RADIUS.sm,
    marginBottom: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  info: {
    color: '#065F46',
    backgroundColor: '#D1FAE5',
    padding: 10,
    borderRadius: RADIUS.sm,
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
  helperText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  linkText: { fontSize: 12, fontWeight: '700', color: COLORS.accent },
  forgotRow: { alignSelf: 'flex-end', marginBottom: 8, marginTop: -4 },
  cooldownText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 12,
  },
});
