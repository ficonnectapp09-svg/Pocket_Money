import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/common/BrandLogo';
import { PrimaryButton, SecondaryButton } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function LoginScreen() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <SafeAreaView style={styles.container}>
      <View style={styles.brandBanner}>
        <BrandLogo darkBackground width={200} height={36} />
        <Text style={styles.bannerTag}>Super Admin Mobile Console</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to manage Pocket Money operations & payouts</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Email or Mobile</Text>
        <TextInput
          style={styles.input}
          placeholder="admin@pocketmoney.in"
          autoCapitalize="none"
          value={identifier}
          onChangeText={setIdentifier}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.pwdWrap}>
          <TextInput
            style={styles.pwdInput}
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            {showPassword ? <EyeOff size={18} color={COLORS.textSecondary} /> : <Eye size={18} color={COLORS.textSecondary} />}
          </TouchableOpacity>
        </View>

        <PrimaryButton
          title={loading ? 'Signing In...' : 'Sign In'}
          onPress={handleLogin}
          disabled={loading}
          style={{ marginTop: 8 }}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.navy, justifyContent: 'center', padding: 20 },
  brandBanner: { alignItems: 'center', marginBottom: 22 },
  bannerTag: { color: COLORS.yellow, fontSize: 12, fontWeight: '600', marginTop: 6, letterSpacing: 0.6 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 24 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 18 },
  error: { color: COLORS.danger, backgroundColor: COLORS.dangerBg, padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, marginBottom: 14, fontSize: 14, color: COLORS.textPrimary },
  pwdWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, marginBottom: 14 },
  pwdInput: { flex: 1, padding: 12, fontSize: 14, color: COLORS.textPrimary },
  eyeBtn: { paddingHorizontal: 12 },
});
