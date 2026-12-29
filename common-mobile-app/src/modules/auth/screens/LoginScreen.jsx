import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import { EarnInput, EarnPasswordInput, EarnPrimaryButton } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login({ identifier: identifier.trim(), password });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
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
              <Sparkles size={13} color="#A7F3D0" />
              <Text style={styles.bannerTag}>POCKET EARN • REFER &amp; EARN</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in with your Partner or Manager account</Text>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <EarnInput
              label="Email or 10-digit Mobile"
              required
              placeholder="user@pocketmoney.in"
              autoCapitalize="none"
              value={identifier}
              onChangeText={setIdentifier}
            />

            <EarnPasswordInput
              label="Password"
              required
              placeholder="Enter password"
              value={password}
              onChangeText={setPassword}
            />

            <EarnPrimaryButton title="Sign In" loading={loading} onPress={handleLogin} style={{ marginTop: 4 }} />

            <View style={styles.demoRow}>
              <TouchableOpacity
                style={styles.demoButton}
                onPress={() => {
                  setIdentifier('manager@pocketmoney.in');
                  setPassword('Manager@12345');
                }}
              >
                <Text style={styles.demoButtonText}>Demo Manager</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoButton}
                onPress={() => {
                  setIdentifier('user@pocketmoney.in');
                  setPassword('User@12345');
                }}
              >
                <Text style={styles.demoButtonText}>Demo User</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.registerLink} onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLinkText}>New Partner? Create User Account →</Text>
            </TouchableOpacity>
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
    backgroundColor: 'rgba(5, 150, 105, 0.28)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  bannerTag: { color: '#A7F3D0', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  card: { backgroundColor: USER_COLORS.surface, borderRadius: USER_RADIUS.xl, padding: 22 },
  title: { fontSize: 22, fontWeight: '800', color: USER_COLORS.textPrimary },
  subtitle: { fontSize: 13, color: USER_COLORS.textSecondary, marginTop: 4, marginBottom: 18 },
  error: {
    color: USER_COLORS.danger,
    backgroundColor: USER_COLORS.dangerBg,
    padding: 10,
    borderRadius: USER_RADIUS.sm,
    marginBottom: 14,
    fontSize: 12,
    fontWeight: '600',
  },
  demoRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  demoButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: USER_COLORS.border,
    backgroundColor: USER_COLORS.bg,
    borderRadius: USER_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  demoButtonText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.primary },
  registerLink: { marginTop: 16, alignItems: 'center' },
  registerLinkText: { fontSize: 13, fontWeight: '700', color: USER_COLORS.accent },
});
