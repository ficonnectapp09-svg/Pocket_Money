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
      <div>
        <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827]">Support &amp; Help Desk</h1>
        <p className="text-sm text-[#64748B]">Raise a ticket or track responses from the support team</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate(form);
          }}
          className="lg:col-span-5 rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#111827]">Raise a Support Ticket</h2>
          <input
            required
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
          >
            <option value="GENERAL">General</option>
            <option value="LEAD_VERIFICATION">Lead Verification</option>
            <option value="WALLET_PAYOUT">Wallet &amp; Payout</option>
          </select>
          <textarea
            required
            placeholder="Describe your issue..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            className="w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
          />
          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? 'Submitting...' : 'Submit Ticket'}
          </Button>
        </form>

        <div className="lg:col-span-7 min-w-0 rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#BDBDBD] text-sm font-bold text-[#111827]">My Tickets</div>
          {isLoading ? (
            <p className="p-6 text-sm text-[#64748B]">Loading tickets...</p>
          ) : !tickets.length ? (
            <p className="p-8 text-center text-sm text-[#64748B]">No support tickets yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tickets.map((t) => (
                <li key={t._id} className="p-4 flex items-start justify-between gap-4 hover:bg-[#A6A6A6]/25">
                  <div>
                    <p className="text-xs font-mono font-semibold text-[#047857]">{t.ticketId}</p>
                    <p className="text-sm font-bold text-[#111827] mt-0.5">{t.subject}</p>
                    {t.adminReply && <p className="text-xs text-[#047857] mt-1">Reply: {t.adminReply}</p>}
                  </div>
                  <StatusBadge status={t.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
