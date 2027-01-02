import { useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Phone, Users, X } from 'lucide-react';

export default function MemberDetailsDrawer({ memberDetail, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!memberDetail) return null;

  const m = memberDetail.member || {};
  const ls = memberDetail.leadStats || {};

  const handleCopyMobile = () => {
    if (!m.mobile) return;
    navigator.clipboard?.writeText(m.mobile);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-[#F3F4F6] border-l border-[#D1D5DB] p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D1D5DB] pb-3">
          <div>
            <span className="rounded-full bg-[#08243D] px-2.5 py-0.5 text-[10px] font-bold text-[#FFCC00]">
              Level {m.relativeLevel ?? 1} {m.isDirectMember ? '• Direct Member' : '• Network Member'}
            </span>
            <h3 className="mt-1 text-lg font-bold text-[#0F172A]">{m.fullName}</h3>
            <p className="text-xs text-[#374151]">{m.userId} • Status: {m.status}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#D1D5DB] bg-[#FFFFFF] p-2 text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contact Actions (Direct Members Only) */}
        {m.isDirectMember && m.mobile && (
          <div className="rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#374151]">Authorized Contact</p>
            <div className="text-xs space-y-1 text-[#0F172A]">
              <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-[#003B8F]" /> {m.mobile}</p>
              {m.email && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-[#003B8F]" /> {m.email}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${m.mobile}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#08243D] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Phone className="h-3.5 w-3.5" /> Call
              </a>
              <a
                href={`https://wa.me/91${m.mobile}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopyMobile}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] bg-[#F3F4F6] px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#166534]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Mobile'}
              </button>
            </div>
          </div>
        )}

        {/* Referral Information */}
        <div className="rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] p-4 space-y-2 text-xs text-[#1F2937]">
          <p className="font-bold uppercase tracking-wider text-[#374151] flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#003B8F]" /> Referral Information
          </p>
          <p><strong>Direct Referring Person:</strong> {m.directReferrerName || '—'}</p>
          <p><strong>Joined Team:</strong> {new Date(m.teamJoinedAt || m.createdAt).toLocaleDateString('en-IN')}</p>
          <p><strong>Direct Referrals:</strong> {m.directReferralCount ?? 0} • <strong>Downstream Network:</strong> {m.downstreamNetworkCount ?? 0}</p>
        </div>

        {/* Lead Performance */}
        <div className="rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] p-4 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#374151]">Lead Performance</p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-[#F3F4F6] p-2.5 border border-[#D1D5DB]">
              <p className="text-[#4B5563]">Total</p>
              <p className="text-base font-bold text-[#0F172A]">{ls.total ?? 0}</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2.5 border border-emerald-200">
              <p className="text-[#166534]">Approved</p>
              <p className="text-base font-bold text-[#166534]">{ls.approved ?? 0}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2.5 border border-amber-200">
              <p className="text-[#92400E]">Pending</p>
              <p className="text-base font-bold text-[#92400E]">{ls.pending ?? 0}</p>
            </div>
            <div className="rounded-lg bg-red-50 p-2.5 border border-red-200">
              <p className="text-[#B91C1C]">Rejected</p>
              <p className="text-base font-bold text-[#B91C1C]">{ls.rejected ?? 0}</p>
            </div>
            <div className="rounded-lg bg-[#F3F4F6] p-2.5 border border-[#D1D5DB]">
              <p className="text-[#4B5563]">Duplicate</p>
              <p className="text-base font-bold text-[#0F172A]">{ls.duplicate ?? 0}</p>
            </div>
            <div className="rounded-lg bg-[#F3F4F6] p-2.5 border border-[#D1D5DB]">
              <p className="text-[#4B5563]">Info Req</p>
              <p className="text-base font-bold text-[#0F172A]">{ls.additionalInfoRequested ?? 0}</p>
            </div>
          </div>
        </div>

        {/* Reward Information (Direct Members Only) */}
        {m.isDirectMember && (
          <div className="rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] p-4 space-y-2 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#374151]">Reward Information</p>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-[#F3F4F6] p-2.5 border border-[#D1D5DB]">
                <p className="text-[#4B5563]">Generated</p>
                <p className="text-sm font-bold text-[#0F172A]">₹{memberDetail.generatedRewards ?? 0}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-2.5 border border-emerald-200">
                <p className="text-[#166534]">Distributed</p>
                <p className="text-sm font-bold text-[#166534]">₹{memberDetail.distributedRewards ?? 0}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-2.5 border border-amber-200">
                <p className="text-[#92400E]">Pending</p>
                <p className="text-sm font-bold text-[#92400E]">₹{memberDetail.pendingAgreedRewards ?? 0}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
