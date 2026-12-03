// src/components/ui/EmptyState.jsx
const EmptyState = ({ icon = '📭', title, description, action }) => (
  <div className="card relative overflow-hidden px-6 py-12 text-center">
    <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#FACC15]/15 blur-2xl" />
    <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-[#18181B]/5 blur-2xl" />
    <div className="relative mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl border border-[#E7E4DC] bg-[#F5F3EE] text-3xl shadow-sm" aria-hidden="true">
      {icon}
    </div>
    <h3 className="relative text-base font-bold text-[#111113]">{title}</h3>
    {description && (
      <p className="relative mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-stone-500">
        {description}
      </p>
    )}
    {action && <div className="relative mt-6 flex justify-center">{action}</div>}
  </div>
);

export default EmptyState;
