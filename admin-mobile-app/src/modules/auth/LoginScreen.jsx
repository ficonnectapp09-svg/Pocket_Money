import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/common/BrandLogo';
import {
  ExecutiveInput,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
} from '../../components/common/ExecutiveUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function LoginScreen() {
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
      setError(err.response?.data?.message || err.message || 'Sign in failed');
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
            <Text style={styles.title}>Executive Sign In</Text>
            <Text style={styles.subtitle}>
              Authorized Super Admin access for financial & platform governance
            </Text>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <ExecutiveInput
              label="Email or Mobile"
              required
              placeholder="admin@pocketmoney.in"
              autoCapitalize="none"
              value={identifier}
              onChangeText={setIdentifier}
            />

            <PasswordInput
              label="Password"
              required
              placeholder="Enter executive password"
              value={password}
              onChangeText={setPassword}
            />

            <PrimaryButton
              title="Sign In to Console"
              loading={loading}
              onPress={handleLogin}
              style={{ marginTop: 4 }}
            />

            <SecondaryButton
              title="Use Demo Super Admin Credentials"
              onPress={() => {
                setIdentifier('admin@pocketmoney.in');
                setPassword('Admin@12345');
              }}
              style={{ marginTop: 10 }}
            />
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
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 18 },
  error: {
    color: COLORS.danger,
    backgroundColor: COLORS.dangerBg,
    padding: 10,
    borderRadius: RADIUS.sm,
    marginBottom: 14,
    fontSize: 12,
    fontWeight: '600',
  },
});
