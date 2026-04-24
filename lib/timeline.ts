'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BluffSample,
  EvidenceCardData,
  SidePanelState,
  TranscriptLine,
  VerdictData,
} from '@/components/sidepanel/types';

type TranscriptPayload = {
  speaker: 'user' | 'opposing';
  text: string;
  interim?: boolean;
};

type BluffPayload = Pick<BluffSample, 'score' | 'dominantSignal'>;
type ClaimPayload = { id: string; text: string };

export type TimelineEvent =
  | { t_ms: number; type: 'transcript'; payload: TranscriptPayload }
  | { t_ms: number; type: 'evidence'; payload: EvidenceCardData }
  | { t_ms: number; type: 'verdict'; payload: VerdictData }
  | { t_ms: number; type: 'bluff'; payload: BluffPayload }
  | { t_ms: number; type: 'claim'; payload: ClaimPayload };

export type Timeline = {
  duration_ms: number;
  events: TimelineEvent[];
};

const EMPTY_STATE: SidePanelState = {
  transcript: [],
  evidence: [],
  verdicts: [],
  bluffHistory: [],
  currentBluff: null,
  latestClaim: null,
  claims: [],
};

function applyEvent(
  state: SidePanelState,
  event: TimelineEvent,
  idx: number,
): SidePanelState {
  switch (event.type) {
    case 'transcript': {
      const line: TranscriptLine = {
        id: `t${idx}`,
        speaker: event.payload.speaker,
        text: event.payload.text,
        t_ms: event.t_ms,
        interim: event.payload.interim,
      };
      const prev = state.transcript[state.transcript.length - 1];
      if (prev && prev.speaker === line.speaker && prev.interim) {
        return {
          ...state,
          transcript: [...state.transcript.slice(0, -1), line],
        };
      }
      return { ...state, transcript: [...state.transcript, line] };
    }
    case 'evidence':
      return { ...state, evidence: [...state.evidence, event.payload] };
    case 'verdict':
      return { ...state, verdicts: [...state.verdicts, event.payload] };
    case 'bluff': {
      const sample: BluffSample = {
        t_ms: event.t_ms,
        score: event.payload.score,
        dominantSignal: event.payload.dominantSignal,
      };
      return {
        ...state,
        currentBluff: sample,
        bluffHistory: [...state.bluffHistory, sample],
      };
    }
    case 'claim': {
      const entry = {
        id: event.payload.id,
        text: event.payload.text,
        t_ms: event.t_ms,
      };
      return {
        ...state,
        latestClaim: { id: entry.id, text: entry.text },
        claims: [...state.claims, entry],
      };
    }
  }
}

function rebuild(timeline: Timeline, targetMs: number): {
  state: SidePanelState;
  nextIdx: number;
} {
  let s: SidePanelState = EMPTY_STATE;
  let idx = 0;
  for (let i = 0; i < timeline.events.length; i++) {
    if (timeline.events[i].t_ms <= targetMs) {
      s = applyEvent(s, timeline.events[i], i);
      idx = i + 1;
    } else {
      break;
    }
  }
  return { state: s, nextIdx: idx };
}

type UseTimelineOptions = {
  url: string;
  autoplay?: boolean;
  loop?: boolean;
};

export function useTimeline({ url, autoplay = false, loop = false }: UseTimelineOptions) {
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [state, setState] = useState<SidePanelState>(EMPTY_STATE);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const stateRef = useRef<SidePanelState>(EMPTY_STATE);
  stateRef.current = state;
  const progressRef = useRef(0);
  progressRef.current = progress;

  const nextIdxRef = useRef(0);
  const anchorRef = useRef<{ perfNow: number; tMs: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastProgressUpdateRef = useRef(0);

  // Fetch timeline on mount / url change
  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then((r) => r.json() as Promise<Timeline>)
      .then((data) => {
        if (cancelled) return;
        setTimeline(data);
        if (autoplay) setIsPlaying(true);
      })
      .catch((e) => {
        if (!cancelled) console.error('[useTimeline] failed to fetch', url, e);
      });
    return () => {
      cancelled = true;
    };
  }, [url, autoplay]);

  // RAF ticking while playing
  useEffect(() => {
    if (!timeline || !isPlaying) return;

    anchorRef.current = { perfNow: performance.now(), tMs: progressRef.current };

    const tick = () => {
      const anchor = anchorRef.current;
      if (!anchor || !timeline) return;

      const now = performance.now();
      let t = anchor.tMs + (now - anchor.perfNow);

      if (t >= timeline.duration_ms) {
        if (loop) {
          t = t % timeline.duration_ms;
          anchorRef.current = { perfNow: now, tMs: t };
          stateRef.current = EMPTY_STATE;
          setState(EMPTY_STATE);
          nextIdxRef.current = 0;
        } else {
          setProgress(timeline.duration_ms);
          setIsPlaying(false);
          return;
        }
      }

      let idx = nextIdxRef.current;
      let next: SidePanelState | null = null;
      while (idx < timeline.events.length && timeline.events[idx].t_ms <= t) {
        next = applyEvent(next ?? stateRef.current, timeline.events[idx], idx);
        idx++;
      }
      if (next !== null) {
        stateRef.current = next;
        setState(next);
        nextIdxRef.current = idx;
      }

      if (now - lastProgressUpdateRef.current > 33) {
        setProgress(t);
        lastProgressUpdateRef.current = now;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [timeline, isPlaying, loop]);

  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);

  const seek = useCallback(
    (targetMs: number) => {
      if (!timeline) return;
      const clamped = Math.max(0, Math.min(timeline.duration_ms, targetMs));
      const { state: rebuiltState, nextIdx } = rebuild(timeline, clamped);
      stateRef.current = rebuiltState;
      setState(rebuiltState);
      nextIdxRef.current = nextIdx;
      setProgress(clamped);
      anchorRef.current = { perfNow: performance.now(), tMs: clamped };
    },
    [timeline],
  );

  return {
    state,
    play,
    pause,
    seek,
    progress,
    duration: timeline?.duration_ms ?? 0,
    isPlaying,
  };
}
