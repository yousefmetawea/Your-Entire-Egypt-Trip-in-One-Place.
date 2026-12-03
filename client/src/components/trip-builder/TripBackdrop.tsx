import './tripStage.css';

/** Light header ground: soft grid and colour glows. No photo. Decorative only. */
export function TripBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] overflow-hidden"
      aria-hidden="true"
    >
      <div className="trip-grid absolute inset-0" />
      <div className="absolute -start-24 top-6 size-[420px] rounded-full bg-[#b6ce67]/35 blur-3xl" />
      <div className="absolute -end-20 top-24 size-[380px] rounded-full bg-[#8cc4ff]/30 blur-3xl" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#f1f4e6] to-transparent" />
    </div>
  );
}
