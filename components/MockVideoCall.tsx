'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Mic,
  Video,
  Share2,
  PhoneOff,
  Pause,
  Play,
  Users,
} from 'lucide-react';
import type {
  EvidenceCardData,
  TranscriptLine,
  VerdictData,
} from '@/components/sidepanel/types';
import CounterEvidenceCard from '@/components/sidepanel/CounterEvidenceCard';
import FactCheckAlert from '@/components/sidepanel/FactCheckAlert';

type Claim = { id: string; text: string };

type Props = {
  isOpposingSpeaking?: boolean;
  isUserSpeaking?: boolean;
  latestOpposingLine?: TranscriptLine | null;
  latestClaim?: Claim | null;
  latestEvidence?: EvidenceCardData | null;
  latestVerdict?: VerdictData | null;
  // analyzing: only show the "parley analyzing" indicator once the timeline has
  // emitted its first transcript line — before that there's nothing to analyze.
  analyzing?: boolean;
  paused?: boolean;
  onResume?: () => void;
};

// Static-ghost approach (Phase 3A): when a new evidence/verdict event fires,
// the card materializes briefly on the video call before docking in the side
// panel. Phase 3B (cross-pane fly animation) was skipped — the bounding-rect
// math under AnimatePresence in the side panel produced layout-shift jank.
const GHOST_VISIBLE_MS = 600;

const CAPTION_VISIBLE_MS = 6000;
const CLAIM_BADGE_MS = 2000;
const CLAIM_LABEL_MS = 1500;
const CLAIM_HIGHLIGHT_MS = 2500;

// Visitor is dropping in mid-conversation; starting at 14:32 reinforces "you're
// already in this negotiation" framing.
const TIMER_START_SECONDS = 14 * 60 + 32;

function formatTimer(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Find longest contiguous word-run from `claim` that appears (case-insensitive)
// in `caption`. Returns the matched substring as it appears in caption, or null.
function findClaimMatch(caption: string, claim: string): string | null {
  const claimWords = claim.split(/\s+/).filter((w) => w.length > 0);
  const lowerCaption = caption.toLowerCase();
  for (let len = claimWords.length; len >= 2; len--) {
    for (let start = 0; start + len <= claimWords.length; start++) {
      const phrase = claimWords
        .slice(start, start + len)
        .join(' ')
        .replace(/[.,;:]$/g, '');
      const idx = lowerCaption.indexOf(phrase.toLowerCase());
      if (idx !== -1) {
        return caption.slice(idx, idx + phrase.length);
      }
    }
  }
  return null;
}

export default function MockVideoCall({
  isOpposingSpeaking = false,
  isUserSpeaking = false,
  latestOpposingLine = null,
  latestClaim = null,
  latestEvidence = null,
  latestVerdict = null,
  analyzing = false,
  paused = false,
  onResume,
}: Props) {
  const latestClaimId = latestClaim?.id ?? null;
  const reducedMotion = useReducedMotion() ?? false;

  // Meeting timer ticks once per second from the seed value.
  const [timerSeconds, setTimerSeconds] = useState(TIMER_START_SECONDS);
  useEffect(() => {
    const id = window.setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Caption strip dims when an opposing line hasn't arrived in the last 6s.
  const [captionFresh, setCaptionFresh] = useState(false);
  useEffect(() => {
    if (!latestOpposingLine) {
      setCaptionFresh(false);
      return;
    }
    setCaptionFresh(true);
    const id = window.setTimeout(() => setCaptionFresh(false), CAPTION_VISIBLE_MS);
    return () => window.clearTimeout(id);
  }, [latestOpposingLine?.id]);

  // Claim flash + badge + caption-strip label/highlight: re-trigger each time
  // latestClaimId changes.
  const [claimFlashKey, setClaimFlashKey] = useState(0);
  const [claimBadgeVisible, setClaimBadgeVisible] = useState(false);
  const [claimLabelVisible, setClaimLabelVisible] = useState(false);
  const [claimHighlightActive, setClaimHighlightActive] = useState(false);
  useEffect(() => {
    if (!latestClaimId) return;
    setClaimFlashKey((k) => k + 1);
    setClaimBadgeVisible(true);
    setClaimLabelVisible(true);
    setClaimHighlightActive(true);
    const t1 = window.setTimeout(() => setClaimBadgeVisible(false), CLAIM_BADGE_MS);
    const t2 = window.setTimeout(() => setClaimLabelVisible(false), CLAIM_LABEL_MS);
    const t3 = window.setTimeout(
      () => setClaimHighlightActive(false),
      CLAIM_HIGHLIGHT_MS,
    );
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [latestClaimId]);

  // Ghost cards: show the most recent evidence/verdict as an overlay on the
  // video call for 600ms after they fire, then hide (the real card stays in
  // the side panel).
  const [ghostEvidenceId, setGhostEvidenceId] = useState<string | null>(null);
  const [ghostVerdictId, setGhostVerdictId] = useState<string | null>(null);
  useEffect(() => {
    if (!latestEvidence) return;
    setGhostEvidenceId(latestEvidence.id);
    const id = window.setTimeout(() => setGhostEvidenceId(null), GHOST_VISIBLE_MS);
    return () => window.clearTimeout(id);
  }, [latestEvidence?.id]);
  useEffect(() => {
    if (!latestVerdict) return;
    setGhostVerdictId(latestVerdict.id);
    const id = window.setTimeout(() => setGhostVerdictId(null), GHOST_VISIBLE_MS);
    return () => window.clearTimeout(id);
  }, [latestVerdict?.id]);

  const captionText = latestOpposingLine?.text ?? '';
  const claimMatch =
    claimHighlightActive && latestClaim
      ? findClaimMatch(captionText, latestClaim.text)
      : null;

  return (
    <div className="relative w-full bg-card border border-hairline rounded-2xl overflow-hidden flex flex-col shadow-xl shadow-black/30">
      {/* Claim-detection border flash (overlays whole window, non-interactive) */}
      <motion.div
        key={claimFlashKey}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-accent z-30"
        initial={{ opacity: 0 }}
        animate={
          claimFlashKey === 0
            ? { opacity: 0 }
            : reducedMotion
              ? { opacity: [0, 0.5, 0] }
              : { opacity: [0, 0.7, 0] }
        }
        transition={{ duration: reducedMotion ? 0.4 : 0.9, ease: 'easeOut' }}
      />

      {/* Fake window chrome */}
      <div className="relative flex items-center gap-2 px-4 py-2.5 border-b border-hairline">
        <div className="flex gap-1.5 shrink-0">
          <span className="w-3 h-3 rounded-full bg-disputed/70" />
          <span className="w-3 h-3 rounded-full bg-unverified/70" />
          <span className="w-3 h-3 rounded-full bg-verified/70" />
        </div>
        {/* Meeting timer — sits ~80px from the green traffic light */}
        <span
          className="ml-20 shrink-0 font-mono text-[11px] text-muted tabular-nums"
          aria-label="Meeting elapsed time"
        >
          {formatTimer(timerSeconds)}
        </span>
        <span className="flex-1 text-center font-sans text-[11px] text-muted truncate">
          Zoom Meeting — Hawthorne v. Meridian • Settlement Conference
        </span>
        {/* Participant count */}
        <span
          className="shrink-0 flex items-center gap-1 font-mono text-[11px] text-muted"
          aria-label="2 participants"
        >
          <Users size={12} aria-hidden />
          2
        </span>
        {/* Persistent "parley analyzing" indicator */}
        <span
          className={`shrink-0 ml-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted pr-1 transition-opacity duration-300 ${
            analyzing ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label="Parley is analyzing the call"
        >
          <motion.span
            aria-hidden
            className="inline-block w-[5px] h-[5px] rounded-full bg-accent"
            animate={
              reducedMotion ? { opacity: 0.8 } : { opacity: [0.4, 1, 0.4] }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            }
          />
          parley analyzing
        </span>
      </div>

      {/* Video area */}
      <div className="relative aspect-[16/10] bg-ink overflow-hidden">
        {/* Full-bleed video feed — padded 12px on top/left/right, butts the
            caption strip on the bottom. Subtle 4px round per Zoom feel. */}
        <div className="absolute left-3 right-3 top-3 bottom-0 rounded-[4px] overflow-hidden bg-[#0f1419]">
          <Image
            src="/avatars/opposing-counsel.png"
            alt="Illustrated portrait of opposing counsel (fictional)"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover object-center"
          />
          {/* Speaking-indicator ring — inset 5px around the video feed */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-[5px] rounded-[2px] border-2 z-[5]"
            style={{ borderColor: '#4ade80' }}
            animate={
              isOpposingSpeaking
                ? reducedMotion
                  ? { opacity: 0.7 }
                  : { opacity: [0.4, 0.8, 0.4] }
                : { opacity: 0 }
            }
            transition={
              isOpposingSpeaking && !reducedMotion
                ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.3 }
            }
          />
        </div>

        {/* Scan line on claim detection — sweeps top→bottom of the video area */}
        {claimFlashKey > 0 &&
          (reducedMotion ? (
            <motion.div
              key={`scan-wash-${claimFlashKey}`}
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-accent z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.08, 0] }}
              transition={{ duration: 0.3, ease: 'linear' }}
            />
          ) : (
            <motion.div
              key={`scan-line-${claimFlashKey}`}
              aria-hidden
              className="pointer-events-none absolute left-0 right-0 h-px bg-accent z-10"
              style={{ opacity: 0.4 }}
              initial={{ top: 0 }}
              animate={{ top: '100%' }}
              transition={{ duration: 0.8, ease: 'linear' }}
            />
          ))}

        {/* Claim-detected badge */}
        <AnimatePresence>
          {claimBadgeVisible && (
            <motion.div
              key={`claim-badge-${claimFlashKey}`}
              className="absolute top-5 right-5 flex items-center gap-1.5 px-2 py-1 rounded-md bg-ink/85 border border-accent z-20"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              aria-live="polite"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden />
              <span className="font-mono text-[10px] uppercase tracking-wider text-paper">
                Claim detected
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ghost preview of evidence/verdict cards before they dock in side panel */}
        <AnimatePresence>
          {ghostEvidenceId && latestEvidence && (
            <motion.div
              key={`ghost-evidence-${ghostEvidenceId}`}
              className="absolute top-[14%] right-5 z-20 w-[260px] origin-top-right border border-hairline rounded-xl px-3 py-2 bg-card/95 backdrop-blur-sm shadow-lg shadow-black/40"
              initial={
                reducedMotion
                  ? { opacity: 0.9 }
                  : { opacity: 0, scale: 0.92, y: -4 }
              }
              animate={{ opacity: 0.9, scale: 0.85, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, x: 12 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
            >
              <CounterEvidenceCard data={latestEvidence} />
            </motion.div>
          )}
          {ghostVerdictId && latestVerdict && (
            <motion.div
              key={`ghost-verdict-${ghostVerdictId}`}
              className="absolute top-[14%] right-5 z-20 w-[260px] origin-top-right bg-card/95 backdrop-blur-sm rounded-xl shadow-lg shadow-black/40"
              initial={
                reducedMotion
                  ? { opacity: 0.9 }
                  : { opacity: 0, scale: 0.92, y: -4 }
              }
              animate={{ opacity: 0.9, scale: 0.85, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, x: 12 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
            >
              <FactCheckAlert data={latestVerdict} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pause-on-interaction control: appears once the user hovers a card */}
        <AnimatePresence>
          {paused && (
            <motion.div
              key="pause-control"
              className="absolute left-1/2 -translate-x-1/2 bottom-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-md bg-ink/90 backdrop-blur-sm border border-hairline shadow-lg shadow-black/40"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              role="status"
            >
              <Pause size={12} className="text-paper" aria-hidden />
              <span className="font-sans text-[11px] text-paper">Paused</span>
              <span className="text-muted">—</span>
              <button
                type="button"
                onClick={onResume}
                className="flex items-center gap-1 font-sans text-[11px] text-paper hover:text-accent transition-colors"
              >
                <Play size={11} aria-hidden />
                Resume
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Name overlay with mic state + live dot */}
        <div className="absolute bottom-3 left-5 flex items-center gap-2 bg-ink/70 backdrop-blur-sm px-2.5 py-1.5 rounded-md z-10">
          <Mic
            size={11}
            className={isOpposingSpeaking ? 'text-[#4ade80]' : 'text-muted'}
            fill={isOpposingSpeaking ? 'currentColor' : 'none'}
            aria-hidden
          />
          <span className="w-1.5 h-1.5 rounded-full bg-verified shrink-0" aria-hidden />
          <span className="font-sans text-[11px] text-paper">
            David Chen, Esq. • Hawthorne &amp; Associates
          </span>
        </div>

        {/* PIP "you" tile — green ring + brightened border when user speaks */}
        <motion.div
          className="absolute bottom-3 right-5 w-[160px] h-[100px] bg-ink rounded-md overflow-hidden shadow-lg shadow-black/40 z-10"
          animate={{
            borderColor: isUserSpeaking ? '#4ade80' : '#2A3240',
            boxShadow: isUserSpeaking
              ? '0 0 0 2px rgba(74, 222, 128, 0.45), 0 10px 15px -3px rgba(0,0,0,0.4)'
              : '0 10px 15px -3px rgba(0,0,0,0.4)',
          }}
          transition={{ duration: 0.25 }}
          style={{ borderWidth: 1, borderStyle: 'solid' }}
        >
          <div className="relative w-full h-full bg-gradient-to-br from-[#151B24] to-[#0d1117] flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="xMidYMid meet"
              className="h-[55%] w-auto opacity-80"
              aria-hidden
            >
              <path d="M12,100 Q12,46 50,46 Q88,46 88,100 Z" fill="#3a4455" />
              <circle cx="50" cy="32" r="15" fill="#3a4455" />
            </svg>
            <span className="absolute bottom-1.5 left-2 font-sans text-[10px] tracking-wide text-paper/80 whitespace-nowrap">
              You • Meridian Logistics
            </span>
          </div>
        </motion.div>
      </div>

      {/* Live caption strip — between video area and control bar */}
      <div className="relative px-4 pt-3">
        {/* CLAIM DETECTED label sits above the strip */}
        <AnimatePresence>
          {claimLabelVisible && (
            <motion.span
              key={`claim-label-${claimFlashKey}`}
              className="absolute -top-[6px] right-4 z-10 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-accent"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden />
              Claim detected
            </motion.span>
          )}
        </AnimatePresence>
        <div
          className={`min-h-[56px] max-h-[72px] rounded-md bg-black/60 backdrop-blur-sm px-4 py-2.5 transition-opacity duration-300 ${
            captionFresh ? 'opacity-100' : 'opacity-30'
          }`}
        >
          <AnimatePresence mode="wait">
            {latestOpposingLine ? (
              <motion.p
                key={latestOpposingLine.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="font-sans text-[14px] leading-[1.4] text-paper"
              >
                {claimMatch
                  ? renderWithHighlight(captionText, claimMatch)
                  : captionText}
              </motion.p>
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                className="font-sans text-[14px] leading-[1.4] text-muted italic"
              >
                Live captions on
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Fake control bar */}
      <div className="flex items-center justify-center gap-3 px-4 py-3 border-t border-hairline mt-3">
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

function renderWithHighlight(caption: string, match: string) {
  const idx = caption.toLowerCase().indexOf(match.toLowerCase());
  if (idx === -1) return caption;
  const before = caption.slice(0, idx);
  const hit = caption.slice(idx, idx + match.length);
  const after = caption.slice(idx + match.length);
  return (
    <>
      {before}
      <span
        className="text-paper underline decoration-accent decoration-2 underline-offset-[3px]"
        style={{ textShadow: '0 0 8px rgba(139, 0, 0, 0.45)' }}
      >
        {hit}
      </span>
      {after}
    </>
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
