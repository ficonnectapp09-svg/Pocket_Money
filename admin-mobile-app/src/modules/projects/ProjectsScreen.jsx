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

const STATUS_OPTIONS = ['Draft', 'Active', 'Paused', 'Completed', 'Archived'];
const EMPTY_FORM = {
  projectCode: '',
  name: '',
  categoryId: '',
  rewardAmount: '',
  description: '',
  eligibilityConditions: '',
  termsAndConditions: '',
  status: 'Draft',
};

export default function ProjectsScreen() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-projects'],
    queryFn: () => adminService.getProjects({ limit: 100 }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-mobile-categories'],
    queryFn: adminService.getCategories,
  });

  const projects = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const sOk = statusFilter === 'ALL' || p.status === statusFilter;
      const qOk =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.categoryId?.name?.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [projects, statusFilter, search]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-mobile-projects'] });
    qc.invalidateQueries({ queryKey: ['admin-mobile-rewards'] });
    qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? adminService.updateProject(editing._id, payload) : adminService.createProject(payload),
    onSuccess: () => {
      invalidate();
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      Alert.alert('Saved', editing ? 'Project updated.' : 'Project created.');
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Save failed'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateProjectStatus(id, status),
    onSuccess: invalidate,
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Status update failed'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      projectCode: p.projectCode || '',
      name: p.name || '',
      categoryId: p.categoryId?._id || p.categoryId || '',
      rewardAmount:
        p.effectiveReward?.amount !== undefined && p.effectiveReward?.amount !== null
          ? String(p.effectiveReward.amount)
          : '',
      description: p.description || '',
      eligibilityConditions: p.eligibilityConditions || '',
      termsAndConditions: p.termsAndConditions || '',
      status: p.status || 'Draft',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.projectCode.trim() || !form.name.trim() || !form.categoryId) {
      Alert.alert('Validation', 'Project Code, Name, and Category are required.');
      return;
    }
    const payload = {
      projectCode: form.projectCode.trim().toUpperCase(),
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      eligibilityConditions: form.eligibilityConditions.trim(),
      termsAndConditions: form.termsAndConditions.trim(),
    };
    if (form.rewardAmount.trim() !== '') {
      const parsedAmount = Number(form.rewardAmount);
      if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
        Alert.alert('Validation', 'Amount per Candidate must be a valid non-negative number.');
        return;
      }
      payload.rewardAmount = parsedAmount;
    }
    if (!editing) payload.status = form.status;
    saveMutation.mutate(payload);
  };

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load projects.</Text>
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
            placeholder="Search projects..."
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['ALL', ...STATUS_OPTIONS].map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.pill, statusFilter === s && styles.pillActive]}
              onPress={() => setStatusFilter(s)}
            >
              <Text style={[styles.pillText, statusFilter === s && styles.pillTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={{ paddingBottom: 28 }}
        ListEmptyComponent={<Text style={styles.empty}>No projects found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.code}>{item.projectCode}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.categoryId?.name || 'Category'} • Reward:{' '}
              {item.effectiveReward ? `₹${item.effectiveReward.amount}` : 'Not configured'}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
                <Edit3 size={14} color={COLORS.navy} />
                <Text style={styles.actionText}>Edit</Text>
              </TouchableOpacity>
              {item.status !== 'Active' && (
                <TouchableOpacity
                  style={styles.activateBtn}
                  onPress={() => statusMutation.mutate({ id: item._id, status: 'Active' })}
                >
                  <Text style={styles.activateText}>Activate</Text>
                </TouchableOpacity>
              )}
              {item.status === 'Active' && (
                <TouchableOpacity
                  style={styles.pauseBtn}
                  onPress={() => statusMutation.mutate({ id: item._id, status: 'Paused' })}
                >
                  <Text style={styles.pauseText}>Pause</Text>
                </TouchableOpacity>
              )}
              {item.status !== 'Archived' && (
                <TouchableOpacity
                  style={styles.archiveBtn}
                  onPress={() => statusMutation.mutate({ id: item._id, status: 'Archived' })}
                >
                  <Text style={styles.archiveText}>Archive</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{editing ? 'Edit Project' : 'Create Project'}</Text>
              <TextInput
                style={styles.input}
                placeholder="Project Code * (e.g. HDFC-CC)"
                autoCapitalize="characters"
                editable={!editing}
                value={form.projectCode}
                onChangeText={(v) => setForm((f) => ({ ...f, projectCode: v }))}
              />
              <TextInput
                style={styles.input}
                placeholder="Project Name *"
                value={form.name}
                onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
              />

              <Text style={styles.label}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {categories.map((c) => (
                    <TouchableOpacity
                      key={c._id}
                      style={[styles.pill, form.categoryId === c._id && styles.pillActive]}
                      onPress={() => setForm((f) => ({ ...f, categoryId: c._id }))}
                    >
                      <Text style={[styles.pillText, form.categoryId === c._id && styles.pillTextActive]}>{c.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.label}>Amount per Candidate / Reward (₹)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 500"
                keyboardType="numeric"
                value={form.rewardAmount}
                onChangeText={(v) => setForm((f) => ({ ...f, rewardAmount: v }))}
              />

              <TextInput
                style={[styles.input, { minHeight: 64 }]}
                placeholder="Description"
                multiline
                value={form.description}
                onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
              />
              <TextInput
                style={styles.input}
                placeholder="Eligibility Conditions"
                value={form.eligibilityConditions}
                onChangeText={(v) => setForm((f) => ({ ...f, eligibilityConditions: v }))}
              />
              <TextInput
                style={styles.input}
                placeholder="Terms & Conditions"
                value={form.termsAndConditions}
                onChangeText={(v) => setForm((f) => ({ ...f, termsAndConditions: v }))}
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
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  err: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  topBar: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  searchWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12 },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.yellow, borderRadius: RADIUS.md, paddingHorizontal: 14 },
  addText: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  pillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  pillTextActive: { color: COLORS.white },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 11, fontWeight: '700', color: COLORS.blue },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.bg },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  actionText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  activateBtn: { backgroundColor: COLORS.successBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  activateText: { fontSize: 12, fontWeight: '700', color: COLORS.success },
  pauseBtn: { backgroundColor: COLORS.warningBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  pauseText: { fontSize: 12, fontWeight: '700', color: COLORS.warning },
  archiveBtn: { backgroundColor: COLORS.dangerBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  archiveText: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center' },
  modalScroll: { padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
