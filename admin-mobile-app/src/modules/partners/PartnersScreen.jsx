import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

const EMPTY = { organizationName: '', contactPerson: '', email: '', phone: '', businessCategory: '' };

export default function PartnersScreen() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data: partners = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-partners'],
    queryFn: () => adminService.getPartners(),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-mobile-partners'] });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? adminService.updatePartner(editing._id, payload) : adminService.createPartner(payload),
    onSuccess: () => {
      invalidate();
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY);
      Alert.alert('Saved', editing ? 'Partner updated.' : 'Partner created.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Save failed'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updatePartnerStatus(id, status),
    onSuccess: invalidate,
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => {
          setEditing(null);
          setForm(EMPTY);
          setModalOpen(true);
        }}
      >
        <Plus size={18} color={COLORS.navy} />
        <Text style={styles.addText}>Add Partner Organization</Text>
      </TouchableOpacity>

      <FlatList
        data={partners}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={<Text style={styles.empty}>No partners found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>{item.organizationName}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.meta}>Contact: {item.contactPerson || '—'} • {item.phone || '—'}</Text>
            <Text style={styles.meta}>{item.email || '—'}</Text>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  setEditing(item);
                  setForm({
                    organizationName: item.organizationName || '',
                    contactPerson: item.contactPerson || '',
                    email: item.email || '',
                    phone: item.phone || '',
                    businessCategory: item.businessCategory || '',
                  });
                  setModalOpen(true);
                }}
              >
                <Edit3 size={14} color={COLORS.navy} />
                <Text style={styles.actionText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() =>
                  statusMutation.mutate({
                    id: item._id,
                    status: item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                  })
                }
              >
                <Text style={styles.actionText}>{item.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Partner' : 'Create Partner'}</Text>
            <TextInput style={styles.input} placeholder="Organization Name *" value={form.organizationName} onChangeText={(v) => setForm((f) => ({ ...f, organizationName: v }))} />
            <TextInput style={styles.input} placeholder="Contact Person" value={form.contactPerson} onChangeText={(v) => setForm((f) => ({ ...f, contactPerson: v }))} />
            <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={form.email} onChangeText={(v) => setForm((f) => ({ ...f, email: v }))} />
            <TextInput style={styles.input} placeholder="Phone" keyboardType="phone-pad" value={form.phone} onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))} />
            <TextInput style={styles.input} placeholder="Business Category" value={form.businessCategory} onChangeText={(v) => setForm((f) => ({ ...f, businessCategory: v }))} />
            <View style={styles.modalBtns}>
              <SecondaryButton title="Cancel" onPress={() => setModalOpen(false)} style={{ flex: 1 }} />
              <PrimaryButton
                title={saveMutation.isPending ? 'Saving...' : 'Save'}
                disabled={saveMutation.isPending}
                onPress={() => {
                  if (!form.organizationName.trim()) return Alert.alert('Required', 'Organization name is required.');
                  return saveMutation.mutate(form);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.yellow, borderRadius: RADIUS.md, paddingVertical: 11, marginBottom: 12 },
  addText: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.navy, flex: 1 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.bg },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  actionText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
