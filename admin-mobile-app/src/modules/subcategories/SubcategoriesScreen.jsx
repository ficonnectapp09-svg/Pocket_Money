import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Search } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

const EMPTY_FORM = { categoryId: '', name: '', description: '', sortOrder: '0' };

export default function SubcategoriesScreen() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-mobile-categories'],
    queryFn: adminService.getCategories,
  });

  const { data: subcategories = [], isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-subcategories'],
    queryFn: () => adminService.getSubcategories(),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subcategories.filter(
      (s) =>
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.categoryId?.name?.toLowerCase().includes(q)
    );
  }, [subcategories, search]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-mobile-subcategories'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing
        ? adminService.updateSubcategory(editing._id, payload)
        : adminService.createSubcategory(payload),
    onSuccess: () => {
      invalidate();
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      Alert.alert('Saved', editing ? 'Subcategory updated.' : 'Subcategory created.');
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Save failed'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminService.updateSubcategory(id, { isActive }),
    onSuccess: invalidate,
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Status update failed'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditing(sub);
    setForm({
      categoryId: sub.categoryId?._id || sub.categoryId || '',
      name: sub.name || '',
      description: sub.description || '',
      sortOrder: String(sub.sortOrder ?? 0),
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.categoryId) {
      Alert.alert('Validation', 'Please select a parent category.');
      return;
    }
    if (!form.name.trim()) {
      Alert.alert('Validation', 'Subcategory name is required.');
      return;
    }
    saveMutation.mutate({
      categoryId: form.categoryId,
      name: form.name.trim(),
      description: form.description.trim(),
      sortOrder: Number(form.sortOrder) || 0,
    });
  };

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load subcategories.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Search size={16} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search subcategories..."
            placeholderTextColor={COLORS.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Plus size={18} color={COLORS.navy} />
          <Text style={styles.addText}>New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={{ paddingBottom: 28 }}
        ListEmptyComponent={<Text style={styles.empty}>No subcategories found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.parentCat}>{item.categoryId?.name || 'Parent Category'}</Text>
                <Text style={styles.name}>{item.name}</Text>
              </View>
              <StatusBadge status={item.isActive ? 'Active' : 'Inactive'} />
            </View>
            {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
                <Edit3 size={14} color={COLORS.navy} />
                <Text style={styles.actionText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => toggleMutation.mutate({ id: item._id, isActive: !item.isActive })}
              >
                <Text style={styles.actionText}>{item.isActive ? 'Deactivate' : 'Activate'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Subcategory' : 'Create Subcategory'}</Text>
            <Text style={styles.label}>Parent Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 42, marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {categories.map((c) => {
                  const active = form.categoryId === c._id;
                  return (
                    <TouchableOpacity
                      key={c._id}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setForm((f) => ({ ...f, categoryId: c._id }))}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
            <TextInput
              style={styles.input}
              placeholder="Subcategory Name *"
              value={form.name}
              onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
            />
            <TextInput
              style={[styles.input, { minHeight: 70 }]}
              placeholder="Description"
              multiline
              value={form.description}
              onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Display Order"
              keyboardType="numeric"
              value={form.sortOrder}
              onChangeText={(v) => setForm((f) => ({ ...f, sortOrder: v }))}
            />
            <View style={styles.modalBtns}>
              <SecondaryButton title="Cancel" onPress={() => setModalOpen(false)} style={{ flex: 1 }} />
              <PrimaryButton
                title={saveMutation.isPending ? 'Saving...' : 'Save'}
                disabled={saveMutation.isPending}
                onPress={handleSave}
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
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  err: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  topBar: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.yellow, borderRadius: RADIUS.md, paddingHorizontal: 14 },
  addText: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  parentCat: { fontSize: 11, fontWeight: '700', color: COLORS.blue, textTransform: 'uppercase' },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  desc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.bg },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  actionText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  chipTextActive: { color: COLORS.white },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
