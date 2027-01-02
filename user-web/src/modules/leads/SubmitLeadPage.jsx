import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, Search } from 'lucide-react';
import { userService } from '../../services/userService';
import BackButton from '../../components/common/BackButton';

export default function SubmitLeadPage() {
  const { projectId: routeProjectId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [step, setStep] = useState(routeProjectId ? 2 : 1);
  const [selectedProjectId, setSelectedProjectId] = useState(routeProjectId || '');
  const [projectSearch, setProjectSearch] = useState('');
  const [customer, setCustomer] = useState({
    fullName: '',
    mobile: '',
    email: '',
    age: '',
    state: '',
    district: '',
    city: '',
    pincode: '',
    description: '',
  });
  const [eligibilityAnswers, setEligibilityAnswers] = useState({});
  const [consent, setConsent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdLead, setCreatedLead] = useState(null);

  useEffect(() => {
    if (routeProjectId) {
      setSelectedProjectId(routeProjectId);
      setStep(2);
    }
  }, [routeProjectId]);

  const { data: projectsRes } = useQuery({
    queryKey: ['user-projects'],
    queryFn: () => userService.getProjects({ limit: 100 }),
  });
  const projects = projectsRes?.data || [];

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) => p.name?.toLowerCase().includes(q) || p.projectCode?.toLowerCase().includes(q)
    );
  }, [projects, projectSearch]);

  const { data: projectDetail } = useQuery({
    queryKey: ['user-project-detail', selectedProjectId],
    queryFn: () => userService.getProjectById(selectedProjectId),
    enabled: Boolean(selectedProjectId),
  });

  const submitMutation = useMutation({
    mutationFn: userService.submitLead,
    onSuccess: (lead) => {
      setCreatedLead(lead);
      qc.invalidateQueries({ queryKey: ['my-leads'] });
      qc.invalidateQueries({ queryKey: ['user-dashboard'] });
    },
    onError: (err) => setErrorMsg(err.response?.data?.message || 'Unable to submit referral'),
  });

  if (createdLead) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 sm:p-8 text-center space-y-4 shadow-sm">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="text-2xl font-extrabold text-[#071B45]">Referral Submitted!</h1>
        <p className="text-sm text-[#111827]">
          Lead ID: <strong className="font-mono">{createdLead.leadId}</strong>
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={`/my-leads/${createdLead._id}`}
            className="rounded-full bg-[#FFCC00] px-5 py-2.5 text-xs font-extrabold text-[#071B45] hover:bg-amber-300"
          >
            Track My Lead
          </Link>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="rounded-full border border-[#BDBDBD] bg-white px-5 py-2.5 text-xs font-bold text-[#111827] cursor-pointer"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const ec = projectDetail?.eligibilityCriteria || {};
  const customCriteria = ec.customCriteria || [];

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!selectedProjectId) return setErrorMsg('Please select a project to continue.');
      return setStep(2);
    }
    if (step === 2) {
      if (customer.fullName.trim().length < 2) return setErrorMsg('Candidate name is required.');
      if (!/^[6-9]\d{9}$/.test(customer.mobile.trim())) return setErrorMsg('Enter a valid 10-digit mobile number.');
      if (!customer.state.trim() || !customer.district.trim() || !customer.city.trim()) {
        return setErrorMsg('State, District, and City are required.');
      }
      if (!/^\d{6}$/.test(customer.pincode.trim())) return setErrorMsg('Enter a valid 6-digit pincode.');
      return setStep(3);
    }
    if (step === 3) {
      if (!consent) return setErrorMsg('Please confirm candidate consent before proceeding.');
      return setStep(4);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    submitMutation.mutate({
      projectId: selectedProjectId,
      customer: {
        ...customer,
        age: customer.age !== '' ? Number(customer.age) : null,
      },
      eligibilityAnswers,
      consent: { obtained: true },
    });
  };

  const stepMeta = [
    { title: 'Choose a Project', desc: 'Select the active referral project.' },
    { title: 'Candidate Details', desc: 'Enter the candidate’s contact and location details.' },
    { title: 'Eligibility & Consent', desc: 'Verify project eligibility criteria and confirm consent.' },
    { title: 'Review & Submit', desc: 'Confirm all details before submitting your referral.' },
  ][step - 1];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <BackButton label="Back to Projects" fallback="/projects" />

      <div className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-5 sm:p-7 space-y-5 shadow-sm">
        {/* Compact Step Progress Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#003B8F]">
            <span>Step {step} of 4</span>
            <span>{Math.round((step / 4) * 100)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#BDBDBD]/50 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#003B8F] transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
          <h1 className="pt-1 text-xl font-extrabold text-[#071B45]">{stepMeta.title}</h1>
          <p className="text-xs text-[#4B5563]">{stepMeta.desc}</p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* Step 1: Choose Project */}
        {step === 1 && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-xl border border-[#BDBDBD] bg-white pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2">
              {filteredProjects.map((p) => {
                const selected = p._id === selectedProjectId;
                return (
                  <button
                    key={p._id}
                    type="button"
                    onClick={() => setSelectedProjectId(p._id)}
                    className={`w-full flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                      selected
                        ? 'border-[#003B8F] bg-[#E0EFFF]'
                        : 'border-[#BDBDBD] bg-white hover:border-[#071B45]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-[#E0EFFF] flex items-center justify-center text-[#071B45]">
                          <Briefcase className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#111827] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#4B5563] truncate">{p.eligibilityConditions || p.projectCode}</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#003B8F] shrink-0">
                      {p.effectiveReward ? `₹${p.effectiveReward.amount}` : 'On Review'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Candidate Details */}
        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#111827] mb-1">Candidate Name *</label>
              <input
                value={customer.fullName}
                onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="Enter full name"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">Mobile Number *</label>
              <input
                type="tel"
                maxLength={10}
                value={customer.mobile}
                onChange={(e) => setCustomer({ ...customer, mobile: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="10-digit mobile"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">Candidate Age</label>
              <input
                type="number"
                min={14}
                max={100}
                value={customer.age}
                onChange={(e) => setCustomer({ ...customer, age: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="e.g. 25"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">Email (Optional)</label>
              <input
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">Pincode *</label>
              <input
                maxLength={6}
                value={customer.pincode}
                onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="6-digit pincode"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">State *</label>
              <input
                value={customer.state}
                onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="State"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">District *</label>
              <input
                value={customer.district}
                onChange={(e) => setCustomer({ ...customer, district: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="District"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#111827] mb-1">City *</label>
              <input
                value={customer.city}
                onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                placeholder="City"
              />
            </div>
          </div>
        )}

        {/* Step 3: Eligibility & Consent */}
        {step === 3 && (
          <div className="space-y-3">
            {(ec.minAge != null || ec.maxAge != null || ec.education || ec.experience) && (
              <div className="rounded-xl border border-[#BDBDBD] bg-white p-3.5 text-xs space-y-1 text-[#111827]">
                <p className="font-extrabold text-[#071B45]">Project Eligibility Summary</p>
                {(ec.minAge != null || ec.maxAge != null) && (
                  <p>Age Range: {ec.minAge ?? '18'} – {ec.maxAge ?? '65'} years</p>
                )}
                {ec.education && <p>Education: {ec.education}</p>}
                {ec.experience && <p>Experience: {ec.experience}</p>}
              </div>
            )}

            {customCriteria.map((c) => (
              <div key={c.key}>
                <label className="block text-xs font-bold text-[#111827] mb-1">
                  {c.label} {c.required ? '*' : ''}
                </label>
                {c.type === 'boolean' ? (
                  <select
                    value={eligibilityAnswers[c.key] ?? ''}
                    onChange={(e) =>
                      setEligibilityAnswers({ ...eligibilityAnswers, [c.key]: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Select...</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                ) : (
                  <input
                    type={c.type === 'number' || c.type === 'range' ? 'number' : c.type === 'date' ? 'date' : 'text'}
                    value={eligibilityAnswers[c.key] ?? ''}
                    onChange={(e) =>
                      setEligibilityAnswers({ ...eligibilityAnswers, [c.key]: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3.5 py-2 text-sm"
                    placeholder={c.description || `Enter ${c.label}`}
                  />
                )}
              </div>
            ))}

            <label className="flex items-start gap-2.5 rounded-xl border border-[#BDBDBD] bg-white p-3.5 text-xs text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4"
              />
              <span>
                I confirm that I have obtained the candidate&apos;s consent to share their details for verification.
              </span>
            </label>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {step === 4 && (
          <form id="submit-lead-form" onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="rounded-xl border border-[#BDBDBD] bg-white p-4 space-y-1.5 text-[#111827]">
              <p><strong>Project:</strong> {projectDetail?.name}</p>
              <p><strong>Reward:</strong> {projectDetail?.effectiveReward ? `₹${projectDetail.effectiveReward.amount}` : 'Configured on Review'}</p>
              <p><strong>Candidate:</strong> {customer.fullName} ({customer.mobile})</p>
              <p><strong>Location:</strong> {customer.city}, {customer.district}, {customer.state} - {customer.pincode}</p>
            </div>
          </form>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-[#BDBDBD]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setStep((s) => s - 1);
              }}
              className="rounded-full border border-[#BDBDBD] bg-white px-4 py-2 text-xs font-bold text-[#111827] cursor-pointer"
            >
              Previous
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#071B45] px-5 py-2 text-xs font-extrabold text-[#FFCC00] hover:bg-[#003B8F] cursor-pointer"
            >
              Continue <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              form="submit-lead-form"
              disabled={submitMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCC00] px-6 py-2.5 text-xs font-extrabold text-[#071B45] hover:bg-amber-300 disabled:opacity-50 cursor-pointer"
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Referral'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
