import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Briefcase,
  Check,
  CheckCircle2,
  Edit3,
  Search,
  ShieldCheck,
} from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import DynamicFormRenderer from '../../../components/forms/DynamicFormRenderer';
import HeaderBackButton from '../../../components/common/HeaderBackButton';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS, SPACING } from '../../../theme/tokens';

const INITIAL_CUSTOMER = {
  fullName: '',
  mobile: '',
  email: '',
  state: '',
  district: '',
  city: '',
  pincode: '',
  interest: '',
  description: '',
};

const CONSENT_TEXT =
  "I confirm that I have obtained the customer's permission to share their information with Forge India Connect and the relevant project partner for the stated purpose.";

function ProjectThumb({ uri, size = 48 }) {
  const [failed, setFailed] = useState(false);
  if (!uri || failed) {
    return (
      <View style={[styles.thumbFallback, { width: size, height: size }]}>
        <Briefcase color={COLORS.navy} size={Math.round(size * 0.45)} />
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      style={{ width: size, height: size, borderRadius: RADIUS.md, backgroundColor: COLORS.bg }}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function SubmitLeadScreen({ route, navigation }) {
  const preselectedId = route?.params?.projectId || null;
  const queryClient = useQueryClient();

  const [step, setStep] = useState(preselectedId ? 2 : 1);
  const [selectedProjectId, setSelectedProjectId] = useState(preselectedId);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [customer, setCustomer] = useState(INITIAL_CUSTOMER);
  const [customFieldsData, setCustomFieldsData] = useState({});
  const [consent, setConsent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submittedLead, setSubmittedLead] = useState(null);

  useEffect(() => {
    if (route?.params?.projectId) {
      setSelectedProjectId(route.params.projectId);
      setStep(2);
      setSubmittedLead(null);
      setSubmitError('');
    }
  }, [route?.params?.projectId]);

  const hasUnsavedChanges = useMemo(() => {
    return (
      Boolean(customer.fullName || customer.mobile || customer.email || customer.state || customer.district || customer.city || customer.pincode || customer.description) ||
      Object.keys(customFieldsData).length > 0
    );
  }, [customer, customFieldsData]);

  const handleStepBack = useCallback(() => {
    if (step === 3) {
      setStep(2);
      return true;
    }
    if (step === 2) {
      if (preselectedId) {
        if (hasUnsavedChanges) {
          Alert.alert(
            'Unsaved Changes',
            'You have unsaved changes. Are you sure you want to leave this page?',
            [
              { text: 'Stay', style: 'cancel' },
              { text: 'Leave', style: 'destructive', onPress: () => navigation.goBack() },
            ]
          );
          return true;
        }
        navigation.goBack();
        return true;
      }
      setStep(1);
      return true;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
      return true;
    }
    return false;
  }, [step, preselectedId, hasUnsavedChanges, navigation]);

  useEffect(() => {
    if (navigation.canGoBack() || step === 2 || step === 3) {
      navigation.setOptions({
        headerLeft: () => <HeaderBackButton onPress={handleStepBack} />,
      });
    }
  }, [navigation, handleStepBack, step]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleStepBack);
    return () => sub.remove();
  }, [handleStepBack]);

  const projectsQuery = useQuery({
    queryKey: ['common-user-projects'],
    queryFn: () => userMobileService.getProjects({ status: 'Active', limit: 100 }),
    retry: 1,
  });

  const projectDetailQuery = useQuery({
    queryKey: ['common-user-project-detail', selectedProjectId],
    queryFn: () => userMobileService.getProjectById(selectedProjectId),
    enabled: Boolean(selectedProjectId),
  });

  const projects = useMemo(
    () => (Array.isArray(projectsQuery.data) ? projectsQuery.data : projectsQuery.data?.items || []),
    [projectsQuery.data]
  );

  const categories = useMemo(() => {
    const map = new Map();
    projects.forEach((p) => {
      if (p.categoryId?._id) map.set(p.categoryId._id, p.categoryId.name);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const catOk = selectedCategory === 'ALL' || p.categoryId?._id === selectedCategory;
      const q = searchText.trim().toLowerCase();
      const textOk =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.categoryId?.name?.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [projects, selectedCategory, searchText]);

  const selectedProject =
    projectDetailQuery.data || projects.find((p) => p._id === selectedProjectId) || null;
  const customForm = projectDetailQuery.data?.customForm || [];

  const submitMutation = useMutation({
    mutationFn: userMobileService.submitLead,
    onSuccess: (lead) => {
      setSubmitError('');
      queryClient.invalidateQueries({ queryKey: ['common-user-leads'] });
      queryClient.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      setSubmittedLead(lead);
      setStep(4);
    },
    onError: (err) => {
      setSubmitError(
        err?.response?.data?.message || 'Unable to submit lead. Please review and try again.'
      );
    },
  });

  const validateStep2 = () => {
    const errs = {};
    if (!selectedProjectId) {
      setStep(1);
      return false;
    }
    if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
      errs.fullName = 'Customer full name must be at least 2 characters.';
    }
    if (!/^[6-9]\d{9}$/.test(customer.mobile.trim())) {
      errs.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
    }
    if (customer.email.trim() && !/^\S+@\S+\.\S+$/.test(customer.email.trim())) {
      errs.email = 'Enter a valid customer email address.';
    }
    if (!customer.state.trim()) errs.state = 'State is required.';
    if (!customer.district.trim()) errs.district = 'District is required.';
    if (!customer.city.trim()) errs.city = 'City is required.';
    if (!/^\d{6}$/.test(customer.pincode.trim())) {
      errs.pincode = 'Enter a valid 6-digit pincode.';
    }

    for (const field of customForm) {
      if (field.required) {
        const val = customFieldsData[field.key];
        const emptyArray = Array.isArray(val) && val.length === 0;
        const emptyVal = val === undefined || val === null || val === '' || val === false;
        if (emptyArray || emptyVal) {
          errs[field.key] = `${field.label} is required.`;
        }
      }
    }

    if (!consent) {
      errs.consent = 'Customer consent confirmation is mandatory.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConfirmSubmit = () => {
    if (submitMutation.isPending) return;
    setSubmitError('');
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    submitMutation.mutate({
      projectId: selectedProjectId,
      customer: {
        fullName: customer.fullName.trim(),
        mobile: customer.mobile.trim(),
        email: customer.email.trim() || null,
        state: customer.state.trim(),
        district: customer.district.trim(),
        city: customer.city.trim(),
        pincode: customer.pincode.trim(),
        interest: customer.interest.trim() || null,
        description: customer.description.trim() || null,
      },
      customFieldsData,
      consent: {
        obtained: true,
        consentText: CONSENT_TEXT,
      },
    });
  };

  const handleReset = () => {
    setCustomer(INITIAL_CUSTOMER);
    setCustomFieldsData({});
    setConsent(false);
    setFieldErrors({});
    setSubmitError('');
    setSubmittedLead(null);
    setSelectedProjectId(null);
    setStep(1);
  };

  // FINAL: Submission Success Screen
  if (step === 4 && submittedLead) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.successWrap}>
        <View style={styles.successCard}>
          <View style={styles.successIconWrap}>
            <CheckCircle2 color={COLORS.success} size={46} />
          </View>
          <Text style={styles.successTitle}>Lead Submitted Successfully</Text>
          <Text style={styles.successSub}>
            Your referral has been recorded and queued for Manager verification.
          </Text>

          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Lead ID</Text>
              <Text style={styles.summaryValue}>{submittedLead.leadId}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Project Name</Text>
              <Text style={styles.summaryValue}>{selectedProject?.name || 'Project'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Submission Date</Text>
              <Text style={styles.summaryValue}>
                {new Date(submittedLead.createdAt || Date.now()).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Current Lead Status</Text>
              <StatusBadge status={submittedLead.status || 'Pending'} />
            </View>
          </View>

          <PrimaryButton
            title="View My Leads"
            onPress={() => {
              handleReset();
              navigation.navigate('UserTabs', { screen: 'MyLeads' });
            }}
            style={{ width: '100%', marginTop: 16 }}
          />
          <SecondaryButton
            title="Back to Home"
            onPress={() => {
              handleReset();
              navigation.navigate('UserTabs', { screen: 'UserDashboard' });
            }}
            style={{ width: '100%', marginTop: 10 }}
          />
          <TouchableOpacity onPress={handleReset} style={{ marginTop: 14, paddingVertical: 6 }}>
            <Text style={styles.submitAnotherText}>Submit Another Lead</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        step === 1 ? (
          <RefreshControl
            refreshing={projectsQuery.isRefetching}
            onRefresh={() => projectsQuery.refetch()}
          />
        ) : undefined
      }
    >
      {/* Header */}
      <View style={styles.headerBlock}>
        <Text style={styles.pageTitle}>Submit a Lead</Text>
        <Text style={styles.pageSub}>
          Refer genuine customers with consent and earn verified rewards.
        </Text>
      </View>

      {/* 3-Step Progress Indicator */}
      <View style={styles.stepper}>
        {[
          { num: 1, label: 'Project' },
          { num: 2, label: 'Customer' },
          { num: 3, label: 'Review' },
        ].map((item, idx) => {
          const active = step === item.num;
          const done = step > item.num;
          return (
            <React.Fragment key={item.num}>
              <View style={styles.stepItem}>
                <View
                  style={[
                    styles.stepCircle,
                    active && styles.stepCircleActive,
                    done && styles.stepCircleDone,
                  ]}
                >
                  {done ? (
                    <Check color={COLORS.white} size={14} strokeWidth={3} />
                  ) : (
                    <Text style={[styles.stepNum, active && styles.stepNumActive]}>{item.num}</Text>
                  )}
                </View>
                <Text style={[styles.stepLabel, (active || done) && styles.stepLabelActive]}>
                  {item.label}
                </Text>
              </View>
              {idx < 2 && <View style={[styles.stepLine, done && styles.stepLineDone]} />}
            </React.Fragment>
          );
        })}
      </View>

      {/* STEP 1: Project Selection */}
      {step === 1 && (
        <View>
          <View style={styles.searchBox}>
            <Search color={COLORS.textSecondary} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by project or category..."
              placeholderTextColor={COLORS.textSecondary}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          {categories.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catRow}
            >
              <TouchableOpacity
                style={[styles.catChip, selectedCategory === 'ALL' && styles.catChipActive]}
                onPress={() => setSelectedCategory('ALL')}
              >
                <Text
                  style={[
                    styles.catChipText,
                    selectedCategory === 'ALL' && styles.catChipTextActive,
                  ]}
                >
                  All Projects
                </Text>
              </TouchableOpacity>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catChip, selectedCategory === cat.id && styles.catChipActive]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      selectedCategory === cat.id && styles.catChipTextActive,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {projectsQuery.isLoading ? (
            <View style={{ gap: 10, marginTop: 6 }}>
              {[1, 2, 3].map((k) => (
                <View key={k} style={styles.skeletonCard}>
                  <View style={styles.skeletonBarLg} />
                  <View style={styles.skeletonBarSm} />
                </View>
              ))}
            </View>
          ) : projectsQuery.isError ? (
            <View style={styles.stateBox}>
              <AlertCircle color={COLORS.danger} size={34} />
              <Text style={styles.errorTitle}>
                {!projectsQuery.error?.response
                  ? 'Network Connection Error'
                  : projectsQuery.error?.response?.status === 401
                  ? 'Session Expired'
                  : 'Unable to Load Projects'}
              </Text>
              <Text style={styles.stateSub}>
                {projectsQuery.error?.response?.data?.message ||
                  'Could not reach the Pocket Money backend. Please check your connection.'}
              </Text>
              <PrimaryButton
                title="Retry"
                onPress={() => projectsQuery.refetch()}
                style={{ marginTop: 12, paddingHorizontal: 28 }}
              />
            </View>
          ) : filteredProjects.length === 0 ? (
            <View style={styles.stateBox}>
              <Briefcase color={COLORS.textSecondary} size={34} />
              <Text style={styles.emptyTitle}>
                {projects.length === 0 ? 'No Active Projects Available' : 'No Matching Projects'}
              </Text>
              <Text style={styles.stateSub}>
                {projects.length === 0
                  ? 'There are currently no active referral projects published. Pull down or tap Refresh.'
                  : 'Try clearing your search or category filters.'}
              </Text>
              <SecondaryButton
                title={projects.length === 0 ? 'Refresh' : 'Clear Filters'}
                onPress={() => {
                  if (projects.length === 0) {
                    projectsQuery.refetch();
                  } else {
                    setSearchText('');
                    setSelectedCategory('ALL');
                  }
                }}
                style={{ marginTop: 12 }}
              />
            </View>
          ) : (
            filteredProjects.map((proj) => {
              const rewardAmt = proj.effectiveReward?.amount ?? 0;
              const rewardType = proj.effectiveReward?.rewardType || 'FIXED';
              const rewardCond = proj.effectiveReward?.minEligibilityNote;
              return (
                <View
                  key={proj._id}
                  style={[
                    styles.projectCard,
                    selectedProjectId === proj._id && styles.projectCardSelected,
                  ]}
                >
                  <View style={styles.projectTop}>
                    <ProjectThumb uri={proj.imageUrl} size={48} />
                    <View style={{ flex: 1 }}>
                      <View style={styles.rowBetween}>
                        <Text style={styles.projectCat} numberOfLines={1}>
                          {proj.categoryId?.name || 'General'}
                        </Text>
                        <StatusBadge status={proj.status} />
                      </View>
                      <Text style={styles.projectName}>{proj.name}</Text>
                      {proj.effectiveReward ? (
                        <Text style={styles.rewardLine}>
                          Reward: ₹{rewardAmt} ({rewardType})
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  {proj.description ? (
                    <Text style={styles.projectDesc} numberOfLines={2}>
                      {proj.description}
                    </Text>
                  ) : null}
                  {proj.eligibilityConditions ? (
                    <Text style={styles.eligLine} numberOfLines={2}>
                      Eligibility: {proj.eligibilityConditions}
                    </Text>
                  ) : null}
                  {rewardCond ? (
                    <Text style={styles.eligLine} numberOfLines={1}>
                      Condition: {rewardCond}
                    </Text>
                  ) : null}

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.viewDetailsBtn}
                      onPress={() =>
                        navigation.navigate('ProjectDetail', { id: proj._id, name: proj.name })
                      }
                    >
                      <Text style={styles.viewDetailsText}>View Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.selectProjBtn}
                      onPress={() => {
                        setSelectedProjectId(proj._id);
                        setCustomFieldsData({});
                        setFieldErrors({});
                        setStep(2);
                      }}
                    >
                      <Text style={styles.selectProjText}>Select Project</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {/* STEP 2: Customer Details + Dynamic Form + Consent */}
      {step === 2 && (
        <View>
          <View style={styles.selectedBanner}>
            <ProjectThumb uri={selectedProject?.imageUrl} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerLabel}>
                {selectedProject?.categoryId?.name || 'SELECTED PROJECT'}
              </Text>
              <Text style={styles.bannerTitle}>{selectedProject?.name || 'Loading...'}</Text>
              {selectedProject?.effectiveReward ? (
                <Text style={styles.bannerReward}>
                  Reward: ₹{selectedProject.effectiveReward.amount ?? 0} (
                  {selectedProject.effectiveReward.rewardType || 'FIXED'})
                </Text>
              ) : null}
            </View>
            <TouchableOpacity style={styles.changeBtn} onPress={() => setStep(1)}>
              <Text style={styles.changeBtnText}>Change</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Customer Basic Information</Text>

            <Text style={styles.label}>Customer Full Name *</Text>
            <TextInput
              style={[styles.input, fieldErrors.fullName && styles.inputError]}
              placeholder="e.g. Rajesh Kumar"
              placeholderTextColor={COLORS.textSecondary}
              value={customer.fullName}
              onChangeText={(v) => setCustomer((c) => ({ ...c, fullName: v }))}
            />
            {fieldErrors.fullName ? <Text style={styles.errText}>{fieldErrors.fullName}</Text> : null}

            <Text style={styles.label}>Primary Mobile Number *</Text>
            <TextInput
              style={[styles.input, fieldErrors.mobile && styles.inputError]}
              placeholder="10-digit Indian mobile"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="phone-pad"
              maxLength={10}
              value={customer.mobile}
              onChangeText={(v) => setCustomer((c) => ({ ...c, mobile: v }))}
            />
            {fieldErrors.mobile ? <Text style={styles.errText}>{fieldErrors.mobile}</Text> : null}

            <Text style={styles.label}>Email Address (Optional)</Text>
            <TextInput
              style={[styles.input, fieldErrors.email && styles.inputError]}
              placeholder="customer@example.com"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              value={customer.email}
              onChangeText={(v) => setCustomer((c) => ({ ...c, email: v }))}
            />
            {fieldErrors.email ? <Text style={styles.errText}>{fieldErrors.email}</Text> : null}

            <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Customer Address</Text>

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>State *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.state && styles.inputError]}
                  placeholder="Tamil Nadu"
                  placeholderTextColor={COLORS.textSecondary}
                  value={customer.state}
                  onChangeText={(v) => setCustomer((c) => ({ ...c, state: v }))}
                />
                {fieldErrors.state ? <Text style={styles.errText}>{fieldErrors.state}</Text> : null}
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>District *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.district && styles.inputError]}
                  placeholder="Chennai"
                  placeholderTextColor={COLORS.textSecondary}
                  value={customer.district}
                  onChangeText={(v) => setCustomer((c) => ({ ...c, district: v }))}
                />
                {fieldErrors.district ? (
                  <Text style={styles.errText}>{fieldErrors.district}</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.city && styles.inputError]}
                  placeholder="Chennai"
                  placeholderTextColor={COLORS.textSecondary}
                  value={customer.city}
                  onChangeText={(v) => setCustomer((c) => ({ ...c, city: v }))}
                />
                {fieldErrors.city ? <Text style={styles.errText}>{fieldErrors.city}</Text> : null}
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Pincode *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.pincode && styles.inputError]}
                  placeholder="600001"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="numeric"
                  maxLength={6}
                  value={customer.pincode}
                  onChangeText={(v) => setCustomer((c) => ({ ...c, pincode: v }))}
                />
                {fieldErrors.pincode ? <Text style={styles.errText}>{fieldErrors.pincode}</Text> : null}
              </View>
            </View>

            <Text style={styles.label}>Customer Interest / Notes (Optional)</Text>
            <TextInput
              style={[styles.input, { minHeight: 70 }]}
              placeholder="Helpful context about the customer's requirement"
              placeholderTextColor={COLORS.textSecondary}
              multiline
              textAlignVertical="top"
              value={customer.description}
              onChangeText={(v) => setCustomer((c) => ({ ...c, description: v }))}
            />

            {projectDetailQuery.isLoading ? (
              <ActivityIndicator color={COLORS.navy} style={{ marginVertical: 14 }} />
            ) : (
              <DynamicFormRenderer
                fields={customForm}
                values={customFieldsData}
                errors={fieldErrors}
                onChange={setCustomFieldsData}
              />
            )}

            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.consentBox,
                consent && styles.consentBoxActive,
                fieldErrors.consent && styles.inputError,
              ]}
              onPress={() => setConsent((prev) => !prev)}
            >
              <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
                {consent && <Check color={COLORS.navy} size={14} strokeWidth={3} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.consentTitle}>Customer Consent Confirmation *</Text>
                <Text style={styles.consentText}>{CONSENT_TEXT}</Text>
              </View>
            </TouchableOpacity>
            {fieldErrors.consent ? <Text style={styles.errText}>{fieldErrors.consent}</Text> : null}

            <View style={styles.btnRow}>
              <SecondaryButton title="Previous" onPress={() => setStep(1)} style={{ flex: 1 }} />
              <PrimaryButton
                title="Continue to Review"
                onPress={() => {
                  if (validateStep2()) setStep(3);
                }}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      )}

      {/* STEP 3: Review & Submit */}
      {step === 3 && (
        <View style={styles.card}>
          <View style={styles.reviewHeader}>
            <ShieldCheck color={COLORS.navy} size={22} />
            <Text style={styles.sectionTitle}>Review & Submit Lead</Text>
          </View>

          {submitError ? (
            <View style={styles.errorBanner}>
              <AlertCircle color={COLORS.danger} size={16} />
              <Text style={styles.errorBannerText}>{submitError}</Text>
            </View>
          ) : null}

          <View style={styles.reviewBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.reviewHeading}>Project Details</Text>
              <TouchableOpacity style={styles.editLink} onPress={() => setStep(1)}>
                <Edit3 color={COLORS.blue} size={13} />
                <Text style={styles.editLinkText}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.reviewValue}>{selectedProject?.name}</Text>
            <Text style={styles.reviewItem}>
              Category: {selectedProject?.categoryId?.name || 'General'}
            </Text>
            <Text style={styles.reviewSub}>
              Configured Reward: ₹{selectedProject?.effectiveReward?.amount ?? 0}
              {selectedProject?.effectiveReward?.minEligibilityNote
                ? ` (${selectedProject.effectiveReward.minEligibilityNote})`
                : ''}
            </Text>
          </View>

          <View style={styles.reviewBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.reviewHeading}>Customer Details</Text>
              <TouchableOpacity style={styles.editLink} onPress={() => setStep(2)}>
                <Edit3 color={COLORS.blue} size={13} />
                <Text style={styles.editLinkText}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.reviewItem}>Name: {customer.fullName}</Text>
            <Text style={styles.reviewItem}>Mobile: {customer.mobile}</Text>
            {customer.email ? <Text style={styles.reviewItem}>Email: {customer.email}</Text> : null}
            <Text style={styles.reviewItem}>
              Address: {customer.city}, {customer.district}, {customer.state} - {customer.pincode}
            </Text>
            {customer.description ? (
              <Text style={styles.reviewItem}>Notes: {customer.description}</Text>
            ) : null}
          </View>

          {customForm.length > 0 && (
            <View style={styles.reviewBlock}>
              <View style={styles.rowBetween}>
                <Text style={styles.reviewHeading}>Project-Specific Responses</Text>
                <TouchableOpacity style={styles.editLink} onPress={() => setStep(2)}>
                  <Edit3 color={COLORS.blue} size={13} />
                  <Text style={styles.editLinkText}>Edit</Text>
                </TouchableOpacity>
              </View>
              {customForm.map((field) => {
                const rawVal = customFieldsData[field.key];
                const displayVal = Array.isArray(rawVal)
                  ? rawVal.join(', ')
                  : typeof rawVal === 'boolean'
                  ? rawVal
                    ? 'Yes'
                    : 'No'
                  : rawVal || '—';
                return (
                  <Text key={field.key} style={styles.reviewItem}>
                    {field.label}: {String(displayVal)}
                  </Text>
                );
              })}
            </View>
          )}

          <View style={styles.reviewBlock}>
            <Text style={styles.reviewHeading}>Customer Consent</Text>
            <Text style={[styles.reviewItem, { color: COLORS.success, fontWeight: '700' }]}>
              Confirmed — Customer permission obtained
            </Text>
          </View>

          <View style={styles.btnRow}>
            <SecondaryButton
              title="Previous"
              onPress={() => setStep(2)}
              disabled={submitMutation.isPending}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              title={submitMutation.isPending ? 'Submitting...' : 'Confirm & Submit Lead'}
              onPress={handleConfirmSubmit}
              disabled={submitMutation.isPending}
              style={{ flex: 2 }}
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.md, paddingBottom: 36 },
  headerBlock: { marginBottom: 12 },
  pageTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy },
  pageSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  stepItem: { alignItems: 'center', gap: 4 },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bg,
  },
  stepCircleActive: { backgroundColor: COLORS.yellow, borderColor: COLORS.navy },
  stepCircleDone: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  stepNum: { fontSize: 12, fontWeight: '800', color: COLORS.textSecondary },
  stepNumActive: { color: COLORS.navy },
  stepLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  stepLabelActive: { color: COLORS.navy, fontWeight: '700' },
  stepLine: {
    width: 44,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 8,
    marginBottom: 14,
  },
  stepLineDone: { backgroundColor: COLORS.success },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: COLORS.textPrimary },
  catRow: { gap: 8, paddingBottom: 10 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  catChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  catChipTextActive: { color: COLORS.white },
  subChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subChipActive: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  subChipText: { fontSize: 11, fontWeight: '600', color: COLORS.navy },
  subChipTextActive: { color: COLORS.white },
  skeletonCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8,
  },
  skeletonBarLg: { height: 16, width: '70%', backgroundColor: COLORS.border, borderRadius: 6 },
  skeletonBarSm: { height: 12, width: '45%', backgroundColor: COLORS.bg, borderRadius: 6 },
  projectCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  projectCardSelected: { borderColor: COLORS.navy, borderWidth: 1.5 },
  projectTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  thumbFallback: {
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  projectCat: { fontSize: 11, fontWeight: '700', color: COLORS.blue, textTransform: 'uppercase', flex: 1 },
  projectName: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  rewardLine: { fontSize: 13, fontWeight: '800', color: COLORS.success, marginTop: 3 },
  projectDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 8, lineHeight: 17 },
  eligLine: { fontSize: 11, color: COLORS.navy, marginTop: 4, fontWeight: '600' },
  cardActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  viewDetailsBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: COLORS.bg,
  },
  viewDetailsText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  selectProjBtn: {
    flex: 1,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: COLORS.yellow,
  },
  selectProjText: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  selectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  bannerLabel: { fontSize: 10, fontWeight: '700', color: COLORS.yellow, letterSpacing: 0.6 },
  bannerTitle: { fontSize: 15, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  bannerReward: { fontSize: 12, color: COLORS.mint, marginTop: 2, fontWeight: '600' },
  changeBtn: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
  },
  changeBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 8 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 5, marginTop: 8 },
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
  errText: { fontSize: 11, color: COLORS.danger, fontWeight: '600', marginTop: 4 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  consentBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 14,
  },
  consentBoxActive: { backgroundColor: COLORS.mint, borderColor: COLORS.navy },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: { backgroundColor: COLORS.yellow },
  consentTitle: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  consentText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3, lineHeight: 17 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.danger,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 12,
  },
  errorBannerText: { fontSize: 12, color: COLORS.danger, fontWeight: '700', flex: 1 },
  reviewBlock: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 10,
  },
  reviewHeading: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase' },
  editLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editLinkText: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  reviewValue: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  reviewSub: { fontSize: 13, fontWeight: '700', color: COLORS.success, marginTop: 4 },
  reviewItem: { fontSize: 13, color: COLORS.textPrimary, marginTop: 4 },
  stateBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    marginTop: 14,
  },
  errorTitle: { fontSize: 15, fontWeight: '800', color: COLORS.danger, marginTop: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 8 },
  stateSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  successWrap: { flexGrow: 1, justifyContent: 'center', padding: SPACING.md },
  successCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    alignItems: 'center',
  },
  successIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.successBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successTitle: { fontSize: 19, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  successSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
  summaryBox: {
    width: '100%',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 14,
    marginTop: 16,
    gap: 10,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  summaryValue: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  submitAnotherText: { fontSize: 13, fontWeight: '700', color: COLORS.blue },
});
