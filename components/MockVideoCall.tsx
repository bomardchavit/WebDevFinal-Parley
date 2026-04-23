import { Mic, Video, Share2, PhoneOff } from 'lucide-react';

export default function MockVideoCall() {
  return (
    <div className="w-full bg-card border border-hairline rounded-2xl overflow-hidden flex flex-col shadow-xl shadow-black/30">
      {/* Fake window chrome */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-hairline">
        <div className="flex gap-1.5 shrink-0">
          <span className="w-3 h-3 rounded-full bg-disputed/70" />
          <span className="w-3 h-3 rounded-full bg-unverified/70" />
          <span className="w-3 h-3 rounded-full bg-verified/70" />
        </div>
        <span className="flex-1 text-center font-sans text-[11px] text-muted truncate">
          Zoom Meeting — Hawthorne v. Meridian • Settlement Conference
        </span>
        <span className="w-[52px] shrink-0" aria-hidden />
      </div>

      {/* Video area */}
      <div className="relative aspect-[16/10] bg-gradient-to-br from-[#1a2230] via-[#151B24] to-[#0f1419] flex items-center justify-center">
        {/* Opposing counsel avatar */}
        <svg
          viewBox="0 0 200 200"
          className="h-[70%] w-auto"
          aria-label="Opposing counsel avatar (stylized)"
        >
          <defs>
            <radialGradient id="avatarGrad" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#5a6578" />
              <stop offset="65%" stopColor="#3a4455" />
              <stop offset="100%" stopColor="#2A3240" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="78" r="34" fill="url(#avatarGrad)" />
          <path
            d="M44,200 Q44,134 100,134 Q156,134 156,200 Z"
            fill="url(#avatarGrad)"
          />
        </svg>

        {/* Name overlay with live dot */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-ink/70 backdrop-blur-sm px-2.5 py-1.5 rounded-md">
          <span className="w-1.5 h-1.5 rounded-full bg-verified shrink-0" aria-hidden />
          <span className="font-sans text-[11px] text-paper">
            David Chen, Esq. • Hawthorne &amp; Associates
          </span>
        </div>

        {/* PIP "you" tile */}
        <div className="absolute bottom-3 right-3 w-[20%] max-w-[140px] aspect-[4/3] bg-ink border border-hairline rounded-md overflow-hidden shadow-lg shadow-black/40">
          <div className="relative w-full h-full bg-gradient-to-br from-[#151B24] to-[#0d1117] flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-[70%] w-auto opacity-80" aria-hidden>
              <circle cx="50" cy="38" r="13" fill="#3a4455" />
              <path d="M22,100 Q22,66 50,66 Q78,66 78,100 Z" fill="#3a4455" />
            </svg>
            <span className="absolute bottom-1 left-1.5 font-sans text-[8px] tracking-wide text-paper/80">
              You • Meridian Logistics
            </span>
          </div>
        </div>
      </div>

      {/* Fake control bar */}
      <div className="flex items-center justify-center gap-3 px-4 py-3 border-t border-hairline">
        <ControlBtn label="Mute">
          <Mic size={16} />
        </ControlBtn>
        <ControlBtn label="Stop video">
          <Video size={16} />
        </ControlBtn>
        <ControlBtn label="Share screen">
          <Share2 size={16} />
        </ControlBtn>
        <button
          type="button"
          aria-label="End call"
          className="w-9 h-9 rounded-full bg-disputed flex items-center justify-center text-paper ml-2"
        >
          <PhoneOff size={16} />
        </button>
      </div>
    </div>
  );
}

function ControlBtn({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="w-9 h-9 rounded-full bg-hairline/60 flex items-center justify-center text-paper/80 hover:bg-hairline transition-colors"
    >
      {children}
    </button>
  );
}
