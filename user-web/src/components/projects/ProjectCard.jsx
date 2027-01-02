import { Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

function formatRewardAmount(reward) {
  if (!reward || reward.amount == null) return 'On Review';
  if (reward.rewardType === 'PERCENTAGE' || reward.type === 'PERCENTAGE') {
    return `${reward.amount}%`;
  }
  return `₹${Number(reward.amount).toLocaleString('en-IN')}`;
}

export default function ProjectCard({ project, index = 0 }) {
  const reward = project?.effectiveReward;
  const isVariable = Boolean(reward?.isVariable || reward?.maxAmount || reward?.rewardType === 'PERCENTAGE');
  const iconBg = index % 2 === 0 ? 'bg-[#E0EFFF]' : 'bg-[#FFF4CD]';
  const imgSrc = project?.imageUrl || project?.bannerUrl;

  return (
    <Link
      to={`/projects/${project._id}`}
      className="group flex flex-col justify-between overflow-hidden rounded-[16px] sm:rounded-[22px] border border-[#BDBDBD] bg-[#F5F5F5] shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#003B8F] transition-all duration-200 min-h-[156px] sm:min-h-[245px]"
    >
      {/* Middle Icon/Logo + Name + Reward Caption */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
        <div className="my-1.5 sm:my-3 flex items-center gap-2.5 sm:gap-3.5">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={project.name}
              className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 rounded-full object-cover border border-[#BDBDBD]"
            />
          ) : (
            <div
              className={`flex h-11 w-11 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full ${iconBg} text-[#071B45]`}
            >
              <Briefcase className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-base font-extrabold text-[#111827] leading-snug line-clamp-2 group-hover:text-[#003B8F] transition-colors">
              {project.name}
            </h3>
            {project.description ? (
              <p className="mt-1 text-[10px] sm:text-xs text-[#4B5563] line-clamp-1">
                {project.description}
              </p>
            ) : null}
          </div>
        </div>

        <p className="text-center text-[10px] sm:text-xs font-semibold text-[#4B5563]">
          {isVariable ? 'Earn up to' : 'Earn per verified lead'}
        </p>
      </div>

      {/* Attached Royal-Blue Bottom Reward Footer */}
      <div className="flex h-[40px] sm:h-[58px] w-full items-center justify-center bg-[#003B8F] px-3">
        <span className="text-sm sm:text-xl font-extrabold text-[#FFCC00] tabular-nums tracking-tight">
          {formatRewardAmount(reward)}
        </span>
      </div>
    </Link>
  );
}
