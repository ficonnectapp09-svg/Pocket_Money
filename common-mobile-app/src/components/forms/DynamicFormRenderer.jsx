import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function DynamicFormRenderer({ fields = [], values = {}, errors = {}, onChange }) {
  if (!fields || fields.length === 0) return null;

  const sortedFields = [...fields].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const setVal = (key, val) => {
    onChange({ ...values, [key]: val });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Project-Specific Information</Text>
      {sortedFields.map((field) => {
        const val = values[field.key];
        const fieldError = errors[field.key];
        const label = (
          <Text style={styles.label}>
            {field.label}
            {field.required ? <Text style={styles.req}> *</Text> : null}
          </Text>
        );

        if (field.type === 'checkbox' || field.type === 'consent') {
          const checked = Boolean(val);
          return (
            <View key={field.key} style={styles.fieldWrap}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.checkRow, checked && styles.checkRowActive, fieldError && styles.inputError]}
                onPress={() => setVal(field.key, !checked)}
              >
                <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                  {checked && <Check color={COLORS.navy} size={14} strokeWidth={3} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.checkLabel}>
                    {field.label}
                    {field.required ? <Text style={styles.req}> *</Text> : null}
                  </Text>
                  {field.helpText ? <Text style={styles.help}>{field.helpText}</Text> : null}
                </View>
              </TouchableOpacity>
              {fieldError ? <Text style={styles.errText}>{fieldError}</Text> : null}
            </View>
          );
        }

        if (field.type === 'dropdown' || field.type === 'radio') {
          const options = field.options || [];
          return (
            <View key={field.key} style={styles.fieldWrap}>
              {label}
              <View style={styles.chipsWrap}>
                {options.map((opt) => {
                  const active = val === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setVal(field.key, opt)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {field.helpText ? <Text style={styles.help}>{field.helpText}</Text> : null}
              {fieldError ? <Text style={styles.errText}>{fieldError}</Text> : null}
            </View>
          );
        }

        if (field.type === 'multi-select') {
          const options = field.options || [];
          const selected = Array.isArray(val) ? val : [];
          const toggleOpt = (opt) => {
            if (selected.includes(opt)) {
              setVal(field.key, selected.filter((item) => item !== opt));
            } else {
              setVal(field.key, [...selected, opt]);
            }
          };
          return (
            <View key={field.key} style={styles.fieldWrap}>
              {label}
              <View style={styles.chipsWrap}>
                {options.map((opt) => {
                  const active = selected.includes(opt);
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => toggleOpt(opt)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {field.helpText ? <Text style={styles.help}>{field.helpText}</Text> : null}
              {fieldError ? <Text style={styles.errText}>{fieldError}</Text> : null}
            </View>
          );
        }

        const keyboardType =
          field.type === 'number'
            ? 'numeric'
            : field.type === 'email'
            ? 'email-address'
            : field.type === 'phone'
            ? 'phone-pad'
            : 'default';

        const placeholder =
          field.placeholder ||
          (field.type === 'date'
            ? 'YYYY-MM-DD'
            : field.type === 'file'
            ? 'Enter document link or reference'
            : `Enter ${field.label}`);

        return (
          <View key={field.key} style={styles.fieldWrap}>
            {label}
            <TextInput
              style={[styles.input, field.type === 'textarea' && styles.textarea, fieldError && styles.inputError]}
              value={val !== undefined && val !== null ? String(val) : ''}
              onChangeText={(txt) => setVal(field.key, txt)}
              placeholder={placeholder}
              placeholderTextColor={COLORS.textSecondary}
              keyboardType={keyboardType}
              autoCapitalize={field.type === 'email' ? 'none' : 'sentences'}
              multiline={field.type === 'textarea'}
              numberOfLines={field.type === 'textarea' ? 3 : 1}
              textAlignVertical={field.type === 'textarea' ? 'top' : 'center'}
            />
            {field.helpText ? <Text style={styles.help}>{field.helpText}</Text> : null}
            {fieldError ? <Text style={styles.errText}>{fieldError}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 10 },
  fieldWrap: { marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 5 },
  req: { color: COLORS.danger },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.bg,
  },
  inputError: { borderColor: COLORS.danger },
  textarea: { minHeight: 84, paddingTop: 10 },
  help: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  errText: { fontSize: 11, color: COLORS.danger, fontWeight: '600', marginTop: 4 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  chipTextActive: { color: COLORS.white },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  checkRowActive: { backgroundColor: COLORS.mint, borderColor: COLORS.navy },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: COLORS.yellow, borderColor: COLORS.navy },
  checkLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
});
