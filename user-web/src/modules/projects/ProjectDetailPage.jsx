import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Coins,
  FileText,
  GraduationCap,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import BackButton from '../../components/common/BackButton';
import StatusBadge from '../../components/common/StatusBadge';

const PROCESS_STEPS = [
  'Check candidate eligibility against the criteria below.',
  'Obtain clear candidate consent before sharing their details.',
  'Submit accurate candidate details through the Add Lead form.',
  'Manager verifies eligibility and approves the lead.',
  'Eligible approved reward is credited automatically.',
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const authed = Boolean(isAuthenticated && user?.role === 'USER');
  const { data: project, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-project-detail', id],
    queryFn: () => userService.getProjectById(id),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#0F172A]">Loading project...</div>;
  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load project. <button onClick={refetch} className="underline ml-1 cursor-pointer">Retry</button>
      </div>
    );
  }

  const ec = project.eligibilityCriteria || {};
  const hasStructuredCriteria =
    ec.minAge != null ||
    ec.maxAge != null ||
    ec.education ||
    ec.experience ||
    (ec.locations && ec.locations.length > 0) ||
    (ec.documents && ec.documents.length > 0) ||
    (ec.customCriteria && ec.customCriteria.length > 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <BackButton label="Back to Projects" fallback="/projects" />
          <h1 className="mt-1 text-2xl sm:text-[28px] font-extrabold text-[#08243D]">{project.name}</h1>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 cols */}
        <div className="lg:col-span-8 rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-6 space-y-5 shadow-sm">
          <div className="flex items-start gap-4">
            {project.imageUrl || project.bannerUrl ? (
              <img
                src={project.imageUrl || project.bannerUrl}
                alt={project.name}
                className="h-20 w-20 rounded-2xl object-cover border border-[#D1D5DB] shrink-0"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E0EFFF] text-[#08243D]">
                <Briefcase className="h-7 w-7" />
              </div>
            )}
            <div>
              <span className="inline-flex items-center rounded-md bg-[#E0EFFF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#003B8F]">
                {project.projectCode}
              </span>
              <p className="mt-2 text-sm text-[#0F172A] leading-relaxed">
                {project.description || 'Refer eligible customers for this project.'}
              </p>
            </div>
          </div>

          {/* Structured Candidate Eligibility */}
          {(hasStructuredCriteria || project.eligibilityConditions) && (
            <div className="rounded-xl bg-white border border-[#D1D5DB] p-4 space-y-3 text-sm">
              <p className="flex items-center gap-2 font-extrabold text-[#08243D]">
                <CheckCircle2 className="h-4 w-4 text-[#047857]" /> Candidate Eligibility
              </p>
              {project.eligibilityConditions && (
                <p className="text-xs text-[#0F172A]">{project.eligibilityConditions}</p>
              )}
              {hasStructuredCriteria && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {(ec.minAge != null || ec.maxAge != null) && (
                    <div className="flex items-center gap-2 rounded-lg bg-[#F8F9FA] px-3 py-2">
                      <UserCheck className="h-4 w-4 text-[#003B8F]" />
                      <span>
                        Age: {ec.minAge ?? '18'} – {ec.maxAge ?? '65'} years
                      </span>
                    </div>
                  )}
                  {ec.education && (
                    <div className="flex items-center gap-2 rounded-lg bg-[#F8F9FA] px-3 py-2">
                      <GraduationCap className="h-4 w-4 text-[#003B8F]" />
                      <span>Education: {ec.education}</span>
                    </div>
                  )}
                  {ec.experience && (
                    <div className="flex items-center gap-2 rounded-lg bg-[#F8F9FA] px-3 py-2">
                      <Briefcase className="h-4 w-4 text-[#003B8F]" />
                      <span>Experience: {ec.experience}</span>
                    </div>
                  )}
                  {ec.locations?.length > 0 && (
                    <div className="flex items-center gap-2 rounded-lg bg-[#F8F9FA] px-3 py-2">
                      <MapPin className="h-4 w-4 text-[#003B8F]" />
                      <span>Locations: {ec.locations.join(', ')}</span>
                    </div>
                  )}
                </div>
              )}
              {ec.documents?.length > 0 && (
                <p className="text-xs text-[#0F172A]">
                  <strong>Required Documents:</strong> {ec.documents.join(', ')}
                </p>
              )}
              {ec.customCriteria?.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-[#0F172A] space-y-1">
                  {ec.customCriteria.map((c, i) => (
                    <li key={c.key || i}>
                      <strong>{c.label}</strong> {c.required ? '(Required)' : '(Optional)'}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Referral Process */}
          <div className="rounded-xl bg-white border border-[#D1D5DB] p-4 space-y-2">
            <p className="flex items-center gap-2 text-sm font-extrabold text-[#08243D]">
              <ShieldCheck className="h-4 w-4 text-[#003B8F]" /> Referral Process
            </p>
            <ol className="list-decimal pl-5 text-xs text-[#0F172A] space-y-1.5">
              {PROCESS_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>

          {project.termsAndConditions && (
            <div className="rounded-xl bg-white border border-[#D1D5DB] p-4 text-sm">
              <p className="flex items-center gap-2 font-bold text-[#0F172A]">
                <FileText className="h-4 w-4 text-[#4B5563]" /> Terms &amp; Conditions
              </p>
              <p className="mt-1.5 text-xs text-[#4B5563]">{project.termsAndConditions}</p>
            </div>
          )}
        </div>

        {/* Right 4 cols */}
        <div className="lg:col-span-4 rounded-2xl bg-[#08243D] p-6 text-white space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Reward Per Lead</span>
            <Coins className="h-5 w-5 text-[#FFCC00]" />
          </div>
          <p className="text-3xl font-extrabold text-[#FFCC00] tabular-nums">
            {project.effectiveReward ? `₹${project.effectiveReward.amount}` : 'Configured on Review'}
          </p>
          <p className="text-xs text-slate-200 leading-relaxed">
            Rewards are credited to your wallet immediately after Manager verification and approval.
          </p>
          <Link
            to={
              authed
                ? `/leads/submit/${project._id}`
                : `/login?redirect=${encodeURIComponent(`/leads/submit/${project._id}`)}`
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FFCC00] px-5 py-3 text-sm font-extrabold text-[#08243D] hover:bg-amber-300 transition"
          >
            Refer Candidate <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
