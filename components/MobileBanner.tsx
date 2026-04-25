// Renders only below the md: breakpoint (768px). The cold-open + side panel
// were designed for ≥1024px; on phones we tell the visitor and let them keep
// scrolling editorial content.
export default function MobileBanner() {
  return (
    <div className="md:hidden sticky top-0 z-40 bg-ink/95 backdrop-blur-sm border-b border-paper/10 px-4 py-2.5">
      <p className="font-serif italic text-[13px] text-paper/85 text-center">
        <span
          className="inline-block w-1.5 h-1.5 rounded-full bg-accent mr-2 align-middle"
          style={{ boxShadow: '0 0 8px rgba(139, 0, 0, 0.6)' }}
        />
        Best viewed on a larger screen — scroll to read on
      </p>
    </div>
  );
}
