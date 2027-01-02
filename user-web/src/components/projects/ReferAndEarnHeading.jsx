export default function ReferAndEarnHeading({ title = 'REFER & EARN' }) {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-5 py-1 sm:py-2">
      <div className="h-[2px] flex-1 max-w-[140px] sm:max-w-[260px] rounded-full bg-[#08243D]/55" />
      <h2 className="rounded-full bg-[#F8F9FA] border border-[#D1D5DB] px-4 sm:px-6 py-1.5 text-xs sm:text-base font-extrabold tracking-[0.14em] text-[#08243D] uppercase text-center shrink-0 shadow-2xs">
        {title}
      </h2>
      <div className="h-[2px] flex-1 max-w-[140px] sm:max-w-[260px] rounded-full bg-[#08243D]/55" />
    </div>
  );
}
