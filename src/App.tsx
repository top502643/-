import { useCallback, useEffect, useRef, useState } from 'react';
import { TennisCanvas } from './components/TennisCanvas';
import { TennisOverlays, TennisTouchControls } from './components/TennisOverlays';
import { TennisScoreboard } from './components/TennisScoreboard';
import { TennisTitleScreen } from './components/TennisTitleScreen';
import type {
  PlayerInputState,
  TennisCareerStats,
  TennisMatchSettings,
  TennisScoreSnapshot,
  TennisScreenState,
} from './types/tennis';
import { tennisAudio } from './utils/tennisAudio';

const CAREER_STORAGE_KEY = 'grand_slam_tennis_career_v1';

function loadCareerStats(): TennisCareerStats {
  try {
    const raw = localStorage.getItem(CAREER_STORAGE_KEY);
    if (!raw) {
      return {
        matchesPlayed: 0,
        matchesWon: 0,
        fastestSmashKmh: 0,
        longestRally: 0,
        muted: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<TennisCareerStats>;
    return {
      matchesPlayed: typeof parsed.matchesPlayed === 'number' ? parsed.matchesPlayed : 0,
      matchesWon: typeof parsed.matchesWon === 'number' ? parsed.matchesWon : 0,
      fastestSmashKmh:
        typeof parsed.fastestSmashKmh === 'number' ? parsed.fastestSmashKmh : 0,
      longestRally: typeof parsed.longestRally === 'number' ? parsed.longestRally : 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return {
      matchesPlayed: 0,
      matchesWon: 0,
      fastestSmashKmh: 0,
      longestRally: 0,
      muted: false,
    };
  }
}

function emptyInput(): PlayerInputState {
  return { left: false, right: false, up: false, down: false, swing: false, lob: false };
}

export default function App() {
  const [screenState, setScreenState] = useState<TennisScreenState>('TITLE_MENU');
  const [settings, setSettings] = useState<TennisMatchSettings>({
    playMode: 'vs_ai',
    difficulty: 'pro',
    surface: 'hard',
    gamesToWin: 3,
  });
  const [runKey, setRunKey] = useState(1);
  const [career, setCareer] = useState<TennisCareerStats>(() => loadCareerStats());

  const [score, setScore] = useState<TennisScoreSnapshot>({
    p1Points: 0,
    p2Points: 0,
    p1Games: 0,
    p2Games: 0,
    server: 1,
    rallyCount: 0,
    lastShotKmh: 0,
    announcement: null,
    phase: 'SERVE_WAIT',
  });
  const [matchResult, setMatchResult] = useState<{
    winner: 1 | 2;
    p1Games: number;
    p2Games: number;
  } | null>(null);

  const p1InputRef = useRef<PlayerInputState>(emptyInput());
  const p2InputRef = useRef<PlayerInputState>(emptyInput());

  useEffect(() => {
    tennisAudio.setMuted(career.muted);
    try {
      localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(career));
    } catch {
      // ignore storage errors
    }
  }, [career]);

  // Keyboard controls for 1P & 2P
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screenState === 'PLAYING') {
        if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
          setScreenState('PAUSED');
          return;
        }

        if (settings.playMode === 'vs_ai') {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') p1InputRef.current.left = true;
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') p1InputRef.current.right = true;
          else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            e.preventDefault();
            p1InputRef.current.up = true;
          } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            e.preventDefault();
            p1InputRef.current.down = true;
          } else if (e.key === ' ' || e.key === 'z' || e.key === 'Z') {
            e.preventDefault();
            p1InputRef.current.swing = true;
          } else if (e.key === 'Shift' || e.key === 'e' || e.key === 'E' || e.key === 'x' || e.key === 'X') {
            p1InputRef.current.lob = true;
          }
        } else {
          // 2P local split keyboard
          if (e.key === 'a' || e.key === 'A') p1InputRef.current.left = true;
          else if (e.key === 'd' || e.key === 'D') p1InputRef.current.right = true;
          else if (e.key === 'w' || e.key === 'W') p1InputRef.current.up = true;
          else if (e.key === 's' || e.key === 'S') p1InputRef.current.down = true;
          else if (e.key === ' ') {
            e.preventDefault();
            p1InputRef.current.swing = true;
          } else if (e.key === 'q' || e.key === 'Q') p1InputRef.current.lob = true;

          if (e.key === 'ArrowLeft') p2InputRef.current.left = true;
          else if (e.key === 'ArrowRight') p2InputRef.current.right = true;
          else if (e.key === 'ArrowUp') {
            e.preventDefault();
            p2InputRef.current.up = true;
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            p2InputRef.current.down = true;
          } else if (e.key === 'Enter') {
            e.preventDefault();
            p2InputRef.current.swing = true;
          } else if (e.key === 'Shift') p2InputRef.current.lob = true;
        }
      } else if (screenState === 'PAUSED' && (e.key === 'p' || e.key === 'P' || e.key === 'Escape')) {
        setScreenState('PLAYING');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (settings.playMode === 'vs_ai') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') p1InputRef.current.left = false;
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') p1InputRef.current.right = false;
        else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') p1InputRef.current.up = false;
        else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') p1InputRef.current.down = false;
        else if (e.key === ' ' || e.key === 'z' || e.key === 'Z') p1InputRef.current.swing = false;
        else if (e.key === 'Shift' || e.key === 'e' || e.key === 'E' || e.key === 'x' || e.key === 'X') {
          p1InputRef.current.lob = false;
        }
      } else {
        if (e.key === 'a' || e.key === 'A') p1InputRef.current.left = false;
        else if (e.key === 'd' || e.key === 'D') p1InputRef.current.right = false;
        else if (e.key === 'w' || e.key === 'W') p1InputRef.current.up = false;
        else if (e.key === 's' || e.key === 'S') p1InputRef.current.down = false;
        else if (e.key === ' ') p1InputRef.current.swing = false;
        else if (e.key === 'q' || e.key === 'Q') p1InputRef.current.lob = false;

        if (e.key === 'ArrowLeft') p2InputRef.current.left = false;
        else if (e.key === 'ArrowRight') p2InputRef.current.right = false;
        else if (e.key === 'ArrowUp') p2InputRef.current.up = false;
        else if (e.key === 'ArrowDown') p2InputRef.current.down = false;
        else if (e.key === 'Enter') p2InputRef.current.swing = false;
        else if (e.key === 'Shift') p2InputRef.current.lob = false;
      }
    };

    const onBlur = () => {
      p1InputRef.current = emptyInput();
      p2InputRef.current = emptyInput();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [screenState, settings.playMode]);

  const startNewMatch = () => {
    p1InputRef.current = emptyInput();
    p2InputRef.current = emptyInput();
    setMatchResult(null);
    setRunKey((k) => k + 1);
    setScreenState('PLAYING');
  };

  const handleStatRecord = useCallback((shotKmh: number, rallyCount: number) => {
    setCareer((prev) => ({
      ...prev,
      fastestSmashKmh: Math.max(prev.fastestSmashKmh, shotKmh),
      longestRally: Math.max(prev.longestRally, rallyCount),
    }));
  }, []);

  const handleMatchFinish = useCallback((winner: 1 | 2, p1Games: number, p2Games: number) => {
    setMatchResult({ winner, p1Games, p2Games });
    setCareer((prev) => ({
      ...prev,
      matchesPlayed: prev.matchesPlayed + 1,
      matchesWon: prev.matchesWon + (winner === 1 ? 1 : 0),
    }));
    setScreenState('MATCH_OVER');
  }, []);

  if (screenState === 'TITLE_MENU') {
    return (
      <TennisTitleScreen
        settings={settings}
        career={career}
        onChangeSettings={setSettings}
        onStartMatch={startNewMatch}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col justify-between pb-5">
      <TennisScoreboard
        settings={settings}
        score={score}
        screenState={screenState}
        muted={career.muted}
        onToggleMute={() => setCareer((prev) => ({ ...prev, muted: !prev.muted }))}
        onTogglePause={() =>
          setScreenState((s) => (s === 'PAUSED' ? 'PLAYING' : 'PAUSED'))
        }
        onRestartMatch={startNewMatch}
        onReturnToTitle={() => setScreenState('TITLE_MENU')}
      />

      <main className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 my-4">
        <div className="relative w-full rounded-2xl overflow-hidden border-2 border-slate-800 shadow-2xl bg-slate-900">
          <TennisCanvas
            settings={settings}
            runKey={runKey}
            screenState={screenState}
            p1InputRef={p1InputRef}
            p2InputRef={p2InputRef}
            onScoreUpdate={setScore}
            onStatRecord={handleStatRecord}
            onMatchFinish={handleMatchFinish}
          />

          <TennisOverlays
            screenState={screenState}
            winner={matchResult?.winner ?? null}
            p1Games={matchResult?.p1Games ?? score.p1Games}
            p2Games={matchResult?.p2Games ?? score.p2Games}
            playMode={settings.playMode}
            fastestSmashKmh={career.fastestSmashKmh}
            onResume={() => setScreenState('PLAYING')}
            onRestartMatch={startNewMatch}
            onReturnToTitle={() => setScreenState('TITLE_MENU')}
          />
        </div>
      </main>

      <TennisTouchControls p1InputRef={p1InputRef} playMode={settings.playMode} />
    </div>
  );
}
