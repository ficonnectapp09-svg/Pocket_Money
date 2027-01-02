import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronRight,
  GitBranch,
  List,
  RotateCcw,
  Search,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { userService } from '../../services/userService';

function getInitials(name = 'U') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function TeamNetworkHierarchy({ onSelectMember }) {
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'LIST' : 'TREE'
  );
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [zoom, setZoom] = useState(1);
  const [expandedMap, setExpandedMap] = useState({});
  const [branchChildren, setBranchChildren] = useState({});
  const [loadingNode, setLoadingNode] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['user-team-hierarchy', search, levelFilter, statusFilter],
    queryFn: () =>
      userService.getTeamHierarchy({
        search: search || undefined,
        level: levelFilter || undefined,
        status: statusFilter,
      }),
  });

  useEffect(() => {
    if (!data?.level1) return;
    const initialBranches = {};
    const initialExpanded = { [data.root?._id]: true };
    if (data.level2) {
      for (const l1 of data.level1) {
        const kids = data.level2.filter((l2) => String(l2.teamOwnerId) === String(l1._id));
        if (kids.length) {
          initialBranches[l1._id] = kids;
        }
      }
    }
    setBranchChildren((prev) => ({ ...initialBranches, ...prev }));
    setExpandedMap((prev) => ({ ...initialExpanded, ...prev }));
  }, [data]);

  const toggleExpand = async (node) => {
    const id = node._id;
    const isExp = Boolean(expandedMap[id]);
    if (isExp) {
      setExpandedMap((prev) => ({ ...prev, [id]: false }));
      return;
    }
    if (!branchChildren[id] && node.directReferralCount > 0) {
      setLoadingNode(id);
      try {
        const kids = await userService.getTeamBranch(id);
        setBranchChildren((prev) => ({ ...prev, [id]: kids }));
      } finally {
        setLoadingNode(null);
      }
    }
    setExpandedMap((prev) => ({ ...prev, [id]: true }));
  };

  const level1 = useMemo(() => data?.level1 || [], [data]);
  const root = data?.root;
  const filteredNodes = data?.filteredNodes;

  const renderTreeNode = (node, isRoot = false) => {
    const children = isRoot ? level1 : branchChildren[node._id] || [];
    const isExpanded = isRoot ? true : Boolean(expandedMap[node._id]);
    const hasKids = (node.directReferralCount || 0) > 0;

    return (
      <div key={node._id} className="flex flex-col items-center">
        {/* Node Card */}
        <div
          className={`w-56 rounded-2xl border p-3 shadow-xs transition ${
            isRoot
              ? 'border-[#08243D] bg-[#08243D] text-white'
              : 'border-[#D1D5DB] bg-[#FFFFFF] text-[#0F172A] hover:border-[#003B8F]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                isRoot ? 'bg-[#FFCC00] text-[#08243D]' : 'bg-[#E5E7EB] text-[#08243D]'
              }`}
            >
              {getInitials(node.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate">{node.fullName}</p>
              <p className={`text-[10px] truncate ${isRoot ? 'text-[#FFCC00]' : 'text-[#4B5563]'}`}>
                {node.userId} • {isRoot ? 'You (Root)' : `Level ${node.level}`}
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-1 text-[10px]">
            <span className={isRoot ? 'text-[#E5E7EB]' : 'text-[#374151]'}>
              Direct: <strong>{node.directReferralCount ?? 0}</strong>
            </span>
            <div className="flex items-center gap-1">
              {!isRoot && (
                <button
                  type="button"
                  onClick={() => onSelectMember?.(node._id)}
                  className="rounded-full bg-[#E5E7EB] px-2 py-0.5 font-bold text-[#08243D] hover:bg-[#FFCC00] cursor-pointer"
                >
                  Details
                </button>
              )}
              {!isRoot && hasKids && (
                <button
                  type="button"
                  onClick={() => toggleExpand(node)}
                  className="rounded-full bg-[#08243D] px-2 py-0.5 font-bold text-white cursor-pointer"
                >
                  {loadingNode === node._id ? '...' : isExpanded ? 'Hide' : `+${node.directReferralCount}`}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Connecting Lines & Children */}
        {isExpanded && children.length > 0 && (
          <div className="flex flex-col items-center">
            <div className="h-5 w-[2px] bg-[#003B8F]/50" />
            <div className="flex items-start gap-5 border-t-2 border-[#003B8F]/40 pt-4 px-2">
              {children.map((child) => (
                <div key={child._id} className="flex flex-col items-center">
                  {renderTreeNode(child, false)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderListBranch = (node, depth = 0) => {
    const children = branchChildren[node._id] || [];
    const isExpanded = Boolean(expandedMap[node._id]);
    const hasKids = (node.directReferralCount || 0) > 0;

    return (
      <div key={node._id} className="space-y-1.5">
        <div
          style={{ marginLeft: `${Math.min(depth, 5) * 16}px` }}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-3.5 py-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {hasKids ? (
              <button
                type="button"
                onClick={() => toggleExpand(node)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E5E7EB] text-[#08243D] cursor-pointer"
                aria-label="Toggle branch"
              >
                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            ) : (
              <span className="w-7 shrink-0" />
            )}
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#08243D] text-[11px] font-bold text-[#FFCC00]">
              {getInitials(node.fullName)}
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">{node.fullName}</p>
              <p className="text-[11px] text-[#374151] truncate">
                {node.userId} • Level {node.level} • Direct: {node.directReferralCount} •{' '}
                {new Date(node.joinedAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectMember?.(node._id)}
            className="rounded-full bg-[#08243D] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#003B8F] shrink-0 cursor-pointer"
          >
            View Details
          </button>
        </div>

        {isExpanded && children.map((kid) => renderListBranch(kid, depth + 1))}
      </div>
    );
  };

  return (
    <section className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-4 sm:p-6 space-y-4 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] flex items-center gap-2">
            <Users className="h-5 w-5 text-[#003B8F]" /> Team Network Hierarchy
          </h2>
          <p className="text-xs sm:text-sm text-[#374151]">
            Explore direct and downstream referral branches dynamically
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('TREE')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              viewMode === 'TREE'
                ? 'bg-[#08243D] text-[#FFCC00]'
                : 'bg-[#FFFFFF] border border-[#D1D5DB] text-[#1F2937]'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" /> Tree View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('LIST')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              viewMode === 'LIST'
                ? 'bg-[#08243D] text-[#FFCC00]'
                : 'bg-[#FFFFFF] border border-[#D1D5DB] text-[#1F2937]'
            }`}
          >
            <List className="h-3.5 w-3.5" /> List View
          </button>
        </div>
      </div>

      {/* Filters + Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member name or ID..."
              className="rounded-full border border-[#D1D5DB] bg-[#FFFFFF] pl-8 pr-3 py-1.5 text-xs text-[#0F172A]"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="rounded-full border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#0F172A]"
          >
            <option value="">All Levels</option>
            <option value="1">Level 1 (Direct)</option>
            <option value="2">Level 2</option>
            <option value="3">Level 3</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#0F172A]"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        {viewMode === 'TREE' && !filteredNodes && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))}
              className="rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] p-1.5 text-[#08243D] cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(1)))}
              className="rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] p-1.5 text-[#08243D] cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#08243D] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#374151]">Loading network hierarchy...</div>
      ) : filteredNodes ? (
        <div className="space-y-2">
          {!filteredNodes.length ? (
            <p className="py-6 text-center text-xs text-[#4B5563]">No matching members found in your network.</p>
          ) : (
            filteredNodes.map((n) => renderListBranch(n, 0))
          )}
        </div>
      ) : !level1.length ? (
        <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFFFF] p-8 text-center text-sm text-[#374151]">
          No referral members in your network yet. Share your referral link above to invite members.
        </div>
      ) : viewMode === 'TREE' && root ? (
        <div className="overflow-x-auto rounded-xl border border-[#D1D5DB] bg-[#E5E7EB]/60 p-6">
          <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }} className="min-w-max flex justify-center">
            {renderTreeNode(root, true)}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {level1.map((node) => renderListBranch(node, 0))}
        </div>
      )}
    </section>
  );
}
