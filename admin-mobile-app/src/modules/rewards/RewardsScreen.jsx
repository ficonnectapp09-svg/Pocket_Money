import React, { useState } from 'react';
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
import { Edit3, Plus } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

const LEVELS = ['PROJECT', 'CATEGORY'];
const TYPES = ['FIXED', 'PERCENTAGE'];

export default function RewardsScreen() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('CONFIGS');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    level: 'PROJECT',
    categoryId: '',
    projectId: '',
    rewardType: 'FIXED',
    amount: '',
    percentage: '',
    minEligibilityNote: '',
  });

  const { data: rewards = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-rewards'],
    queryFn: adminService.getRewards,
  });

  const { data: history = [], refetch: refetchHist } = useQuery({
    queryKey: ['admin-mobile-reward-history'],
    queryFn: adminService.getRewardHistory,
    enabled: tab === 'HISTORY',
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-mobile-categories'],
    queryFn: adminService.getCategories,
  });

  const { data: projectsRes } = useQuery({
    queryKey: ['admin-mobile-projects'],
    queryFn: () => adminService.getProjects({ limit: 100 }),
  });

  const projects = Array.isArray(projectsRes) ? projectsRes : projectsRes?.items || [];

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-mobile-rewards'] });
    qc.invalidateQueries({ queryKey: ['admin-mobile-reward-history'] });
    qc.invalidateQueries({ queryKey: ['admin-mobile-projects'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? adminService.updateReward(editing._id, payload) : adminService.createReward(payload),
    onSuccess: () => {
      invalidate();
      setModalOpen(false);
      setEditing(null);
      Alert.alert('Saved', 'Reward configuration saved.');
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Save failed'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminService.updateReward(id, { isActive }),
    onSuccess: invalidate,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      level: 'PROJECT',
      categoryId: categories[0]?._id || '',
      projectId: projects[0]?._id || '',
      rewardType: 'FIXED',
      amount: '',
      percentage: '',
      minEligibilityNote: '',
    });
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      level: r.level || 'PROJECT',
      categoryId: r.categoryId?._id || r.categoryId || '',
      projectId: r.projectId?._id || r.projectId || '',
      rewardType: r.rewardType || 'FIXED',
      amount: String(r.amount ?? ''),
      percentage: String(r.percentage ?? ''),
      minEligibilityNote: r.minEligibilityNote || '',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    const payload = {
      level: form.level,
      rewardType: form.rewardType,
      amount: Number(form.amount) || 0,
      percentage: Number(form.percentage) || 0,
      minEligibilityNote: form.minEligibilityNote.trim(),
    };
    if (form.level === 'PROJECT') payload.projectId = form.projectId;
    if (form.level === 'CATEGORY') payload.categoryId = form.categoryId;
    saveMutation.mutate(payload);
  };

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.tabs}>
          {['CONFIGS', 'HISTORY'].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tabBtn, tab === t && styles.tabActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'CONFIGS' ? 'Active Rules' : 'History'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Plus size={18} color={COLORS.navy} />
          <Text style={styles.addText}>New</Text>
        </TouchableOpacity>
      </View>

      {tab === 'CONFIGS' ? (
        <FlatList
          data={rewards}
          keyExtractor={(i) => i._id}
          onRefresh={refetch}
          refreshing={isRefetching}
          ListEmptyComponent={<Text style={styles.empty}>No reward configurations found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.level}>{item.level} • v{item.version}</Text>
                <StatusBadge status={item.isActive ? 'Active' : 'Inactive'} />
              </View>
              <Text style={styles.target}>
                {item.projectId?.name || item.categoryId?.name || 'Target'}
              </Text>
              <Text style={styles.amount}>
                {item.rewardType === 'PERCENTAGE' ? `${item.percentage}%` : `₹${item.amount}`} ({item.rewardType})
              </Text>
              {item.minEligibilityNote ? <Text style={styles.note}>{item.minEligibilityNote}</Text> : null}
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
      ) : (
        <FlatList
          data={history}
          keyExtractor={(i) => i._id}
          onRefresh={refetchHist}
          refreshing={false}
          ListEmptyComponent={<Text style={styles.empty}>No reward history yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.level}>{item.level} • v{item.version}</Text>
              <Text style={styles.target}>
                {item.projectId?.name || item.categoryId?.name || 'Target'}
              </Text>
              <Text style={styles.amount}>₹{item.amount} ({item.rewardType})</Text>
              <Text style={styles.note}>{item.changeReason} • {new Date(item.createdAt).toLocaleString('en-IN')}</Text>
            </View>
          )}
        />
      )}

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{editing ? 'Edit Reward' : 'Create Reward'}</Text>

              {!editing && (
                <>
                  <Text style={styles.label}>Level</Text>
                  <View style={styles.rowChips}>
                    {LEVELS.map((l) => (
                      <TouchableOpacity
                        key={l}
                        style={[styles.chip, form.level === l && styles.chipActive]}
                        onPress={() => setForm((f) => ({ ...f, level: l }))}
                      >
                        <Text style={[styles.chipText, form.level === l && styles.chipTextActive]}>{l}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {form.level === 'PROJECT' && (
                    <>
                      <Text style={styles.label}>Select Project</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {projects.map((p) => (
                            <TouchableOpacity
                              key={p._id}
                              style={[styles.chip, form.projectId === p._id && styles.chipActive]}
                              onPress={() => setForm((f) => ({ ...f, projectId: p._id }))}
                            >
                              <Text style={[styles.chipText, form.projectId === p._id && styles.chipTextActive]}>{p.name}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </ScrollView>
                    </>
                  )}

                  {form.level === 'CATEGORY' && (
                    <>
                      <Text style={styles.label}>Select Category</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {categories.map((c) => (
                            <TouchableOpacity
                              key={c._id}
                              style={[styles.chip, form.categoryId === c._id && styles.chipActive]}
                              onPress={() => setForm((f) => ({ ...f, categoryId: c._id }))}
                            >
                              <Text style={[styles.chipText, form.categoryId === c._id && styles.chipTextActive]}>{c.name}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </ScrollView>
                    </>
                  )}
                </>
              )}

              <Text style={styles.label}>Reward Type</Text>
              <View style={styles.rowChips}>
                {TYPES.map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.chip, form.rewardType === t && styles.chipActive]}
                    onPress={() => setForm((f) => ({ ...f, rewardType: t }))}
                  >
                    <Text style={[styles.chipText, form.rewardType === t && styles.chipTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                style={styles.input}
                placeholder="Amount (INR)"
                keyboardType="numeric"
                value={form.amount}
                onChangeText={(v) => setForm((f) => ({ ...f, amount: v }))}
              />
              {form.rewardType === 'PERCENTAGE' && (
                <TextInput
                  style={styles.input}
                  placeholder="Percentage (%)"
                  keyboardType="numeric"
                  value={form.percentage}
                  onChangeText={(v) => setForm((f) => ({ ...f, percentage: v }))}
                />
              )}
              <TextInput
                style={styles.input}
                placeholder="Minimum Eligibility Note / Condition"
                value={form.minEligibilityNote}
                onChangeText={(v) => setForm((f) => ({ ...f, minEligibilityNote: v }))}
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
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10 },
  tabs: { flexDirection: 'row', flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 4, borderWidth: 1, borderColor: COLORS.border },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: RADIUS.sm },
  tabActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.yellow },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.yellow, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 9 },
  addText: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  level: { fontSize: 11, fontWeight: '700', color: COLORS.blue },
  target: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  amount: { fontSize: 16, fontWeight: '800', color: COLORS.success, marginTop: 4 },
  note: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.bg },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  actionText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center' },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  rowChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  chipTextActive: { color: COLORS.white },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
