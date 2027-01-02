import { ArrowRight, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

function formatRewardAmount(reward) {
  if (!reward || reward.amount == null) return 'On Review';
  if (reward.rewardType === 'PERCENTAGE' || reward.type === 'PERCENTAGE') {
    return `${reward.amount}%`;
  }
  return `₹${Number(reward.amount).toLocaleString('en-IN')}`;
}

export default function ProjectCard({ project }) {
  const reward = project?.effectiveReward;
  const isVariable = Boolean(reward?.isVariable || reward?.maxAmount || reward?.rewardType === 'PERCENTAGE');
  const imgSrc = project?.imageUrl || project?.bannerUrl;

  return (
    <Link
      to={`/projects/${project._id}`}
      className="group flex flex-col justify-between overflow-hidden rounded-[18px] sm:rounded-[22px] border border-[#D1D5DB] bg-[#F3F4F6] shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#08243D] transition-all duration-200 min-h-[168px] sm:min-h-[245px]"
    >
      {/* Soft-White Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
        <div className="my-1 sm:my-2 flex items-center gap-3">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={project.name}
              className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 rounded-2xl object-cover border border-[#D1D5DB] bg-[#FFFFFF]"
            />
          ) : (
            <div className="flex h-11 w-11 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D1D5DB] bg-[#FFFFFF] text-[#08243D]">
              <Briefcase className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-bold text-[#08243D] leading-snug line-clamp-2 group-hover:text-[#003B8F] transition-colors">
              {project.name}
            </h3>
            {project.description ? (
              <p className="mt-1 text-xs text-[#374151] line-clamp-2">
                {project.description}
              </p>
            ) : null}
          </div>
        </div>

        <p className="pt-2 text-center text-[11px] sm:text-xs font-medium text-[#4B5563]">
          {isVariable ? 'Earn up to' : 'Earn per verified lead'}
        </p>
      </div>

      {/* Attached Deep Navy / Royal Blue Bottom Reward Footer */}
      <div className="flex h-[48px] sm:h-[58px] w-full items-center justify-between gap-2 bg-[#08243D] px-3.5 sm:px-4">
        <span className="text-sm sm:text-xl font-extrabold text-[#FFCC00] tabular-nums tracking-tight">
          {formatRewardAmount(reward)}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFCC00] px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-bold text-[#08243D] group-hover:bg-amber-300 transition">
          Refer Now <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}
