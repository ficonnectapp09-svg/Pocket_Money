export default function ReferAndEarnHeading({ title = 'REFER & EARN' }) {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-5 py-2 sm:py-3">
      <div className="h-[2px] flex-1 max-w-[140px] sm:max-w-[260px] rounded-full bg-gradient-to-r from-transparent via-[#0756B5]/60 to-[#003B8F]" />
      <h2 className="text-sm sm:text-xl font-extrabold tracking-[0.14em] text-[#071B45] uppercase text-center shrink-0">
        {title}
      </h2>
      <div className="h-[2px] flex-1 max-w-[140px] sm:max-w-[260px] rounded-full bg-gradient-to-l from-transparent via-[#0756B5]/60 to-[#003B8F]" />
    </div>
  );
}
