import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Award, Briefcase, Clock, MapPin, Phone, User } from 'lucide-react';
import { userService } from '../../services/userService';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

export default function LeadDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [remarks, setRemarks] = useState('');

  const { data: lead, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-lead-detail', id],
    queryFn: () => userService.getLeadById(id),
  });

  const infoMutation = useMutation({
    mutationFn: () => userService.provideLeadInfo(id, { remarks }),
    onSuccess: () => {
      setRemarks('');
      qc.invalidateQueries({ queryKey: ['my-lead-detail', id] });
      qc.invalidateQueries({ queryKey: ['my-leads'] });
    },
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading lead details...</div>;
  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load lead. <button onClick={refetch} className="underline ml-1 cursor-pointer">Retry</button>
      </div>
    );
  }

  const history = lead?.statusHistory || [];

  return (
    <div className="space-y-6">
      {/* Page Header with Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] mb-1">
            <Link to="/my-leads" className="hover:text-[#047857]">My Leads</Link>
            <span>/</span>
            <span className="text-[#111827] font-semibold">{lead.leadId}</span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827]">Lead Details</h1>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      {/* Balanced Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (~60%) */}
        <div className="lg:col-span-7 min-w-0 space-y-5">
          <div className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="font-mono text-xs font-bold text-[#047857]">{lead.leadId}</p>
                <h2 className="text-xl font-extrabold text-[#111827] mt-1">{lead.customer?.fullName || '—'}</h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Submitted on {new Date(lead.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <StatusBadge status={lead.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5 rounded-xl bg-[#A6A6A6]/25 p-3.5 border border-[#BDBDBD]">
                <Briefcase className="h-4 w-4 text-[#047857] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">Project</p>
                  <p className="font-bold text-[#111827] mt-0.5">{lead.projectId?.name || '—'}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-[#FFFBEB] p-3.5 border border-amber-200/70">
                <Award className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">Reward</p>
                  <p className="font-bold text-[#111827] mt-0.5 tabular-nums">
                    {lead.rewardSnapshot ? `₹${lead.rewardSnapshot.amount}` : '—'}
                    <span className="ml-2 text-xs font-semibold text-[#047857]">
                      ({lead.rewardCredited ? 'Credited' : 'Pending'})
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-[#A6A6A6]/25 p-3.5 border border-[#BDBDBD]">
                <Phone className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">Customer Contact</p>
                  <p className="font-semibold text-[#111827] mt-0.5">{lead.customer?.mobile || '—'}</p>
                  {lead.customer?.email && <p className="text-xs text-[#64748B]">{lead.customer.email}</p>}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-[#A6A6A6]/25 p-3.5 border border-[#BDBDBD]">
                <MapPin className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">Location</p>
                  <p className="font-semibold text-[#111827] mt-0.5">
                    {[lead.customer?.city, lead.customer?.district, lead.customer?.state].filter(Boolean).join(', ') || '—'}
                  </p>
                </div>
              </div>
            </div>

            {lead.duplicateReason && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm">
                <p className="text-xs font-bold uppercase text-rose-700">Duplicate Reason</p>
                <p className="mt-1 text-rose-900">{lead.duplicateReason}</p>
              </div>
            )}

            {lead.publicRemarks && (
              <div className="rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 p-4 text-sm">
                <p className="text-xs font-bold uppercase text-[#64748B]">Review Remarks</p>
                <p className="mt-1 text-[#111827]">{lead.publicRemarks}</p>
              </div>
            )}

            {lead.status === 'Additional Information Required' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  infoMutation.mutate();
                }}
                className="pt-4 border-t border-slate-100 space-y-3"
              >
                <p className="text-sm font-bold text-purple-800">Additional Information Requested</p>
                <textarea
                  required
                  placeholder="Provide the requested customer details..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
                />
                <Button type="submit" disabled={infoMutation.isPending}>
                  {infoMutation.isPending ? 'Submitting...' : 'Submit Information'}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column (~40%): Status History Timeline */}
        <div className="lg:col-span-5 rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-[#047857]" />
            <h2 className="text-base font-bold text-[#111827]">Status History</h2>
          </div>

          {!history.length ? (
            <p className="text-sm text-[#64748B] py-4">No status transitions recorded yet.</p>
          ) : (
            <ul className="space-y-4">
              {history.map((h, i) => (
                <li key={i} className="relative border-l-2 border-[#047857] pl-4 pb-1">
                  <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#047857]" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#111827]">{h.status}</p>
                    <span className="text-[11px] text-[#64748B] tabular-nums">
                      {new Date(h.timestamp).toLocaleString('en-IN')}
                    </span>
                  </div>
                  {h.remarks && <p className="text-xs text-[#64748B] mt-1">{h.remarks}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
