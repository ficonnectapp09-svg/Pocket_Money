import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../../context/AuthContext';

export default function ManagerProfileScreen() {
  const { user, logout } = useAuth();
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.fullName}</Text>
        <Text style={styles.meta}>{user?.email}</Text>
        <Text style={styles.meta}>{user?.mobile}</Text>
        <Text style={styles.role}>Role: {user?.role} (Single Common Manager)</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  name: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  meta: { fontSize: 13, color: '#475569', marginTop: 4 },
  role: { fontSize: 13, fontWeight: '600', color: '#0D9488', marginTop: 8 },
  logoutBtn: { marginTop: 18, backgroundColor: '#E11D48', padding: 12, borderRadius: 8, alignItems: 'center' },
  logoutText: { color: '#FFF', fontWeight: '600' },
});
