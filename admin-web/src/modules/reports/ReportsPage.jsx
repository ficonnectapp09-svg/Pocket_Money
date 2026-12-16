import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import SimpleBarChart from '../../components/charts/SimpleBarChart';
import Loader from '../../components/common/Loader';

export default function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-financial-report'],
    queryFn: adminService.getFinancialReport,
  });

  const handleDownloadCsv = async () => {
    const blob = await adminService.exportLeadsCsv();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pocket-money-leads.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) return <Loader label="Loading financial reports..." />;

  const w = data?.wallets || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Exports"
        subtitle="Financial summaries and downloadable lead reports"
        breadcrumb={['Reports']}
        actions={
          <Button onClick={handleDownloadCsv}>
            <Download className="h-4 w-4" /> Export Leads CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-[#64748B] uppercase">Total Earned</p>
          <p className="mt-2 text-2xl font-bold text-[#15263B] tabular-nums">₹{w.totalEarned ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-[#64748B] uppercase">Available Balance</p>
          <p className="mt-2 text-2xl font-bold text-[#15263B] tabular-nums">₹{w.availableBalance ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-[#64748B] uppercase">Total Withdrawn</p>
          <p className="mt-2 text-2xl font-bold text-[#15263B] tabular-nums">₹{w.totalWithdrawn ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-[#64748B] uppercase">Confirmed Payouts</p>
          <p className="mt-2 text-2xl font-bold text-[#15263B] tabular-nums">{data?.confirmedPayments ?? 0}</p>
        </div>
      </div>

      <SimpleBarChart
        title="Withdrawals by Status"
        subtitle="Count of requests grouped by current status"
        data={data?.withdrawalsByStatus || []}
        labelKey="_id"
        valueKey="count"
      />
    </div>
  );
}
