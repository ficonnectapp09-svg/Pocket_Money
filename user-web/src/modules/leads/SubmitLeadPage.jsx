import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import Button from '../../components/common/Button';
import DynamicFormRenderer from '../../components/forms/DynamicFormRenderer';

const STEPS = [
  'Category & Project',
  'Customer Information',
  'Project Details & Consent',
  'Review & Submit',
];

export default function SubmitLeadPage() {
  const { projectId: paramProjectId } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(paramProjectId ? 1 : 0);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(paramProjectId || '');

  const { data: categories = [] } = useQuery({
    queryKey: ['user-wizard-categories'],
    queryFn: userService.getCategories,
  });

  const { data: projectsRes } = useQuery({
    queryKey: ['user-wizard-projects', selectedCategoryId],
    queryFn: () => userService.getProjects({ categoryId: selectedCategoryId || undefined }),
  });

  const { data: project } = useQuery({
    queryKey: ['user-project-detail', selectedProjectId],
    queryFn: () => userService.getProjectById(selectedProjectId),
    enabled: Boolean(selectedProjectId),
  });

  useEffect(() => {
    if (paramProjectId) {
      setSelectedProjectId(paramProjectId);
      setStep(1);
    }
  }, [paramProjectId]);

  const [customer, setCustomer] = useState({
    fullName: '',
    mobile: '',
    email: '',
    state: '',
    district: '',
    city: '',
    pincode: '',
    interest: '',
    description: '',
  });
  const [customFieldsData, setCustomFieldsData] = useState({});
  const [consentObtained, setConsentObtained] = useState(false);
  const [error, setError] = useState('');

  const submitMutation = useMutation({
    mutationFn: userService.submitLead,
    onSuccess: () => navigate('/my-leads'),
    onError: (err) => setError(err.response?.data?.message || 'Lead submission failed'),
  });

  const projects = projectsRes?.data || [];

  const handleNextFromCustomer = () => {
    setError('');
    if (!customer.fullName.trim()) return setError('Customer name is required.');
    if (!/^[6-9]\d{9}$/.test(customer.mobile)) {
      return setError('Customer mobile must be a valid 10-digit Indian number starting with 6-9.');
    }
    if (!customer.state || !customer.district || !customer.city || !/^\d{6}$/.test(customer.pincode)) {
      return setError('Please complete State, District, City, and 6-digit Pincode.');
    }
    return setStep(2);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-bold text-[#15263B]">Submit a Customer Lead</h1>
        <p className="text-sm text-[#64748B]">Guided referral submission with mandatory customer consent</p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((label, idx) => (
          <div
            key={label}
            className={`rounded-lg px-3 py-2 text-xs font-semibold border ${
              idx === step
                ? 'bg-[#082B50] text-[#FFC900] border-[#082B50]'
                : idx < step
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-[#64748B] border-slate-200'
            }`}
          >
            {idx + 1}. {label}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-2xs">
        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#15263B]">1. Select Category</label>
              <select
                value={selectedCategoryId}
                onChange={(e) => {
                  setSelectedCategoryId(e.target.value);
                  setSelectedProjectId('');
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#15263B]">2. Select Active Project *</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="">Choose a project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} {p.effectiveReward ? `(Reward: ₹${p.effectiveReward.amount})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => {
                  if (!selectedProjectId) return setError('Please select an active project.');
                  setError('');
                  return setStep(1);
                }}
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[#145A91]">Project: {project?.name || 'Loading...'}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Customer Full Name *" value={customer.fullName} onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="10-digit Mobile (6-9...) *" value={customer.mobile} onChange={(e) => setCustomer({ ...customer, mobile: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="email" placeholder="Customer Email (Optional)" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="State *" value={customer.state} onChange={(e) => setCustomer({ ...customer, state: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="District *" value={customer.district} onChange={(e) => setCustomer({ ...customer, district: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="City *" value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="6-digit Pincode *" value={customer.pincode} onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Customer Interest" value={customer.interest} onChange={(e) => setCustomer({ ...customer, interest: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea placeholder="Notes / Context" value={customer.description} onChange={(e) => setCustomer({ ...customer, description: e.target.value })} rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(0)}>Back</Button>
              <Button onClick={handleNextFromCustomer}>Continue</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <DynamicFormRenderer
              fields={project?.customForm || []}
              values={customFieldsData}
              onChange={setCustomFieldsData}
            />
            <label className="flex items-start gap-2.5 rounded-lg bg-[#F5F7FA] p-4 border border-slate-200 text-xs text-[#15263B]">
              <input type="checkbox" checked={consentObtained} onChange={(e) => setConsentObtained(e.target.checked)} className="mt-0.5" />
              <span>
                I confirm that I personally know this customer and have obtained their explicit consent to share their contact details for referral verification.
              </span>
            </label>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
              <Button
                onClick={() => {
                  if (!consentObtained) return setError('Customer consent confirmation is mandatory.');
                  setError('');
                  return setStep(3);
                }}
              >
                Review Submission
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-sm">
            <h2 className="font-semibold text-[#15263B]">Review Lead Summary</h2>
            <div className="rounded-lg bg-[#F5F7FA] p-4 space-y-1.5 text-xs">
              <p><span className="font-semibold">Project:</span> {project?.name}</p>
              <p><span className="font-semibold">Applicable Reward:</span> {project?.effectiveReward ? `₹${project.effectiveReward.amount}` : 'Configured by Super Admin'}</p>
              <p><span className="font-semibold">Customer:</span> {customer.fullName} ({customer.mobile})</p>
              <p><span className="font-semibold">Location:</span> {customer.city}, {customer.district}, {customer.state} - {customer.pincode}</p>
              <p><span className="font-semibold">Customer Consent:</span> Confirmed</p>
            </div>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
              <Button
                disabled={submitMutation.isPending}
                onClick={() =>
                  submitMutation.mutate({
                    projectId: selectedProjectId,
                    customer,
                    customFieldsData,
                    consent: { obtained: true },
                  })
                }
              >
                {submitMutation.isPending ? 'Submitting...' : 'Confirm & Submit Lead'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
