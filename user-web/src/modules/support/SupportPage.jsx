import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

export default function SupportPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ subject: '', category: 'GENERAL', description: '' });
  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['user-support-tickets'],
    queryFn: userService.getMyTickets,
  });

  const mutation = useMutation({
    mutationFn: userService.createTicket,
    onSuccess: () => {
      setForm({ subject: '', category: 'GENERAL', description: '' });
      qc.invalidateQueries({ queryKey: ['user-support-tickets'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-[#15263B]">Support & Help Desk</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 space-y-3"
      >
        <h2 className="text-sm font-semibold text-[#15263B]">Raise a Support Ticket</h2>
        <input
          required
          placeholder="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="GENERAL">General</option>
          <option value="LEAD_VERIFICATION">Lead Verification</option>
          <option value="WALLET_PAYOUT">Wallet & Payout</option>
        </select>
        <textarea
          required
          placeholder="Describe your issue..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <Button type="submit" disabled={mutation.isPending}>Submit Ticket</Button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 text-sm font-semibold text-[#15263B]">My Tickets</div>
        {isLoading ? (
          <p className="p-6 text-sm text-[#64748B]">Loading tickets...</p>
        ) : !tickets.length ? (
          <p className="p-6 text-sm text-[#64748B]">No support tickets yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {tickets.map((t) => (
              <li key={t._id} className="p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#64748B]">{t.ticketId}</p>
                  <p className="text-sm font-semibold text-[#15263B]">{t.subject}</p>
                  {t.adminReply && <p className="text-xs text-emerald-700 mt-1">Reply: {t.adminReply}</p>}
                </div>
                <StatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
