import { useEffect, useRef } from 'react';
import {
  AI_DIFFICULTIES,
  CANVAS_H,
  CANVAS_W,
  CENTER_X,
  COURT_BOTTOM,
  COURT_LEFT,
  COURT_RIGHT,
  COURT_SURFACES,
  COURT_TOP,
  NET_HEIGHT,
  NET_Y,
  SERVE_BOTTOM_Y,
  SERVE_TOP_Y,
} from '../data/tennisConfig';
import {
  type BallTrailPoint,
  type BounceMark,
  renderTennisCourt,
} from '../game/tennisRenderer';
import type {
  PlayerInputState,
  TennisMatchSettings,
  TennisScoreSnapshot,
  TennisScreenState,
} from '../types/tennis';
import { tennisAudio } from '../utils/tennisAudio';

interface TennisCanvasProps {
  settings: TennisMatchSettings;
  runKey: number;
  screenState: TennisScreenState;
  p1InputRef: React.MutableRefObject<PlayerInputState>;
  p2InputRef: React.MutableRefObject<PlayerInputState>;
  onScoreUpdate: (snapshot: TennisScoreSnapshot) => void;
  onStatRecord: (shotKmh: number, rallyCount: number) => void;
  onMatchFinish: (winner: 1 | 2, p1Games: number, p2Games: number) => void;
}

export function TennisCanvas({
  settings,
  runKey,
  screenState,
  p1InputRef,
  p2InputRef,
  onScoreUpdate,
  onStatRecord,
  onMatchFinish,
}: TennisCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenRef = useRef<TennisScreenState>(screenState);
  screenRef.current = screenState;

  const callbacksRef = useRef({ onScoreUpdate, onStatRecord, onMatchFinish });
  callbacksRef.current = { onScoreUpdate, onStatRecord, onMatchFinish };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const surface = COURT_SURFACES[settings.surface];
    const aiCfg = AI_DIFFICULTIES[settings.difficulty];

    let p1Points = 0;
    let p2Points = 0;
    let p1Games = 0;
    let p2Games = 0;
    let server: 1 | 2 = 1;
    let rallyCount = 0;
    let lastShotKmh = 0;
    let phase: 'SERVE_WAIT' | 'RALLY' | 'POINT_OVER' = 'SERVE_WAIT';
    let pointOverTimer = 0;
    let aiServeDelay = 0.85;
    let aiReactionTimer = 0;
    let aiTargetX = CENTER_X;

    const p1 = {
      x: CENTER_X + 70,
      y: COURT_BOTTOM + 6,
      vx: 0,
      vy: 0,
      swingTimer: 0,
      swingType: 'normal' as 'normal' | 'lob' | 'power',
    };

    const p2 = {
      x: CENTER_X - 70,
      y: COURT_TOP - 6,
      vx: 0,
      vy: 0,
      swingTimer: 0,
      swingType: 'normal' as 'normal' | 'lob' | 'power',
    };

    let animTime = 0;

    const ball = {
      x: p1.x,
      y: p1.y - 10,
      z: 18,
      vx: 0,
      vy: 0,
      vz: 0,
      lastHitter: 1 as 1 | 2,
      bouncesOnSide: 0,
      visible: true,
      isPower: false,
    };

    const trail: BallTrailPoint[] = [];
    const bounceMarks: BounceMark[] = [];
    let callout: { text: string; subtext?: string; color: string; timer: number } | null = null;
    let prevP1Swing = false;
    let prevP1Lob = false;
    let prevP2Swing = false;
    let prevP2Lob = false;

    const setupServePositions = () => {
      const isDeuceSide = (p1Points + p2Points) % 2 === 0;
      const p1ServeX = isDeuceSide ? CENTER_X + 75 : CENTER_X - 75;
      const p2ServeX = isDeuceSide ? CENTER_X - 75 : CENTER_X + 75;

      p1.x = p1ServeX;
      p1.y = COURT_BOTTOM + 6;
      p2.x = p2ServeX;
      p2.y = COURT_TOP - 6;

      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ball.bouncesOnSide = 0;
      ball.isPower = false;
      ball.visible = true;
      trail.length = 0;
      rallyCount = 0;

      if (server === 1) {
        ball.x = p1.x + 8;
        ball.y = p1.y - 12;
        ball.z = 22;
        ball.lastHitter = 1;
      } else {
        ball.x = p2.x - 8;
        ball.y = p2.y + 12;
        ball.z = 22;
        ball.lastHitter = 2;
        aiServeDelay = 0.85;
      }
      phase = 'SERVE_WAIT';
    };

    const syncHud = (announcement: string | null) => {
      callbacksRef.current.onScoreUpdate({
        p1Points,
        p2Points,
        p1Games,
        p2Games,
        server,
        rallyCount,
        lastShotKmh,
        announcement,
        phase,
      });
    };

    const awardPoint = (winner: 1 | 2, headline: string, subtext: string, color: string) => {
      if (phase === 'POINT_OVER') return;
      phase = 'POINT_OVER';
      pointOverTimer = 1.45;
      callbacksRef.current.onStatRecord(lastShotKmh, rallyCount);

      if (winner === 1) p1Points += 1;
      else p2Points += 1;

      const gameWonBy1 = p1Points >= 4 && p1Points - p2Points >= 2;
      const gameWonBy2 = p2Points >= 4 && p2Points - p1Points >= 2;

      if (gameWonBy1 || gameWonBy2) {
        if (gameWonBy1) p1Games += 1;
        else p2Games += 1;

        p1Points = 0;
        p2Points = 0;
        server = server === 1 ? 2 : 1;
        tennisAudio.playGameOrMatchWin();

        const matchWinner =
          p1Games >= settings.gamesToWin ? 1 : p2Games >= settings.gamesToWin ? 2 : null;

        if (matchWinner) {
          callout = {
            text: matchWinner === 1 ? 'GAME, SET, MATCH!' : '상대 승리',
            subtext: `${p1Games} : ${p2Games}`,
            color: matchWinner === 1 ? '#10B981' : '#EF4444',
            timer: 1.5,
          };
          syncHud(callout.text);
          window.setTimeout(() => {
            callbacksRef.current.onMatchFinish(matchWinner, p1Games, p2Games);
          }, 950);
          return;
        }

        callout = {
          text: gameWonBy1 ? 'GAME P1!' : 'GAME P2!',
          subtext: `게임 스코어 ${p1Games} : ${p2Games}`,
          color: gameWonBy1 ? '#10B981' : '#38BDF8',
          timer: 1.45,
        };
      } else {
        const isDeuce = p1Points >= 3 && p2Points >= 3 && p1Points === p2Points;
        tennisAudio.playPointWon(winner === 1);
        callout = {
          text: isDeuce ? 'DEUCE!' : headline,
          subtext,
          color,
          timer: 1.4,
        };
      }
      syncHud(callout.text);
    };

    const launchServe = (byPlayer: 1 | 2, isPower: boolean) => {
      phase = 'RALLY';
      ball.lastHitter = byPlayer;
      ball.bouncesOnSide = 0;
      ball.isPower = isPower;
      rallyCount = 1;

      const isDeuceSide = (p1Points + p2Points) % 2 === 0;
      const targetX =
        byPlayer === 1
          ? isDeuceSide
            ? CENTER_X - 95
            : CENTER_X + 95
          : isDeuceSide
            ? CENTER_X + 95
            : CENTER_X - 95;
      const targetY = byPlayer === 1 ? SERVE_TOP_Y + 42 : SERVE_BOTTOM_Y - 42;

      const speedMul = (isPower ? 1.18 : 1.0) * surface.speedFactor;
      const flightTime = 0.58 / speedMul;

      ball.x = byPlayer === 1 ? p1.x : p2.x;
      ball.y = byPlayer === 1 ? p1.y - 10 : p2.y + 10;
      ball.z = 36;
      ball.vx = (targetX - ball.x) / flightTime;
      ball.vy = (targetY - ball.y) / flightTime;
      ball.vz = (0 - ball.z - 0.5 * -820 * flightTime * flightTime) / flightTime;

      const speedPx = Math.hypot(ball.vx, ball.vy);
      lastShotKmh = Math.min(225, Math.round(speedPx * 0.34));
      tennisAudio.playRacketHit(isPower, false);
      syncHud(null);
    };

    const hitBall = (
      hitter: 1 | 2,
      steerX: number,
      steerY: number,
      isLob: boolean
    ) => {
      const playerObj = hitter === 1 ? p1 : p2;
      const dist = Math.hypot(ball.x - playerObj.x, ball.y - playerObj.y);
      const isSweetSpot = dist < 29 && !isLob;
      const isNetSmash =
        !isLob &&
        ((hitter === 1 && p1.y < SERVE_BOTTOM_Y - 12) ||
          (hitter === 2 && p2.y > SERVE_TOP_Y + 12));
      const isPower = isSweetSpot || isNetSmash;

      playerObj.swingType = isLob ? 'lob' : isPower ? 'power' : 'normal';
      ball.lastHitter = hitter;
      ball.bouncesOnSide = 0;
      ball.isPower = isPower;
      rallyCount += 1;

      // Aim inside opponent's singles court
      const aimBaseX = CENTER_X + steerX * 210;
      const clampedTargetX = Math.max(COURT_LEFT + 18, Math.min(COURT_RIGHT - 18, aimBaseX));

      let targetY: number;
      if (hitter === 1) {
        if (isLob) targetY = COURT_TOP + 26;
        else if (steerY < -0.3) targetY = COURT_TOP + 34; // deep drive
        else if (steerY > 0.3) targetY = SERVE_TOP_Y + 35; // short drop angle
        else targetY = COURT_TOP + 68;
      } else {
        if (isLob) targetY = COURT_BOTTOM - 26;
        else if (steerY > 0.3) targetY = COURT_BOTTOM - 34;
        else if (steerY < -0.3) targetY = SERVE_BOTTOM_Y - 35;
        else targetY = COURT_BOTTOM - 68;
      }

      const speedScale =
        (isLob ? 0.72 : isPower ? 1.18 : 1.0) * surface.speedFactor;
      const flightTime = Math.max(0.46, (isLob ? 1.12 : 0.72) / speedScale);

      ball.vx = (clampedTargetX - ball.x) / flightTime;
      ball.vy = (targetY - ball.y) / flightTime;
      ball.vz = (0 - ball.z - 0.5 * -820 * flightTime * flightTime) / flightTime;
      // Ensure high enough to clear the net cleanly
      if (ball.vz < 220 && !isLob) {
        ball.vz = 235;
      }

      const speedPx = Math.hypot(ball.vx, ball.vy);
      lastShotKmh = Math.min(230, Math.round(speedPx * 0.33));
      tennisAudio.playRacketHit(isPower, isLob);

      if (isPower) {
        callout = {
          text: 'POWER SHOT!',
          subtext: `${lastShotKmh} km/h`,
          color: '#FACC15',
          timer: 0.65,
        };
      }
      syncHud(null);
    };

    setupServePositions();
    syncHud(null);

    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (screenRef.current === 'PLAYING') {
        animTime += dt;
        if (p1.swingTimer > 0) p1.swingTimer = Math.max(0, p1.swingTimer - dt);
        if (p2.swingTimer > 0) p2.swingTimer = Math.max(0, p2.swingTimer - dt);
        if (callout) {
          callout.timer -= dt;
          if (callout.timer <= 0) callout = null;
        }
        for (let i = bounceMarks.length - 1; i >= 0; i--) {
          bounceMarks[i].life -= dt;
          if (bounceMarks[i].life <= 0) bounceMarks.splice(i, 1);
        }

        const inp1 = p1InputRef.current;
        const p1SwingJustPressed = inp1.swing && !prevP1Swing;
        const p1LobJustPressed = inp1.lob && !prevP1Lob;
        prevP1Swing = inp1.swing;
        prevP1Lob = inp1.lob;

        const inp2 = p2InputRef.current;
        const p2SwingJustPressed = inp2.swing && !prevP2Swing;
        const p2LobJustPressed = inp2.lob && !prevP2Lob;
        prevP2Swing = inp2.swing;
        prevP2Lob = inp2.lob;

        // Player 1 Movement (nimble court coverage)
        const p1MoveSpeed = 495;
        let dx1 = (inp1.right ? 1 : 0) - (inp1.left ? 1 : 0);
        let dy1 = (inp1.down ? 1 : 0) - (inp1.up ? 1 : 0);
        if (dx1 !== 0 && dy1 !== 0) {
          dx1 *= 0.7071;
          dy1 *= 0.7071;
        }
        if (phase !== 'SERVE_WAIT' || server !== 1) {
          p1.vx = dx1 * p1MoveSpeed;
          p1.vy = dy1 * p1MoveSpeed;
          p1.x = Math.max(COURT_LEFT - 45, Math.min(COURT_RIGHT + 45, p1.x + p1.vx * dt));
          p1.y = Math.max(NET_Y + 26, Math.min(COURT_BOTTOM + 36, p1.y + p1.vy * dt));
        } else {
          p1.vx = dx1 * 220;
          p1.vy = 0;
          p1.x = Math.max(COURT_LEFT + 15, Math.min(COURT_RIGHT - 15, p1.x + p1.vx * dt));
          ball.x = p1.x + 8;
        }

        // Player 2 / AI Movement
        let dx2 = 0;
        let dy2 = 0;
        if (settings.playMode === 'local_2p') {
          dx2 = (inp2.right ? 1 : 0) - (inp2.left ? 1 : 0);
          dy2 = (inp2.down ? 1 : 0) - (inp2.up ? 1 : 0);
          if (dx2 !== 0 && dy2 !== 0) {
            dx2 *= 0.7071;
            dy2 *= 0.7071;
          }
          if (phase !== 'SERVE_WAIT' || server !== 2) {
            p2.vx = dx2 * p1MoveSpeed;
            p2.vy = dy2 * p1MoveSpeed;
            p2.x = Math.max(COURT_LEFT - 45, Math.min(COURT_RIGHT + 45, p2.x + p2.vx * dt));
            p2.y = Math.max(COURT_TOP - 36, Math.min(NET_Y - 26, p2.y + p2.vy * dt));
          } else {
            p2.vx = dx2 * 220;
            p2.vy = 0;
            p2.x = Math.max(COURT_LEFT + 15, Math.min(COURT_RIGHT - 15, p2.x + p2.vx * dt));
            ball.x = p2.x - 8;
          }
        } else {
          p2.vx = 0;
          p2.vy = 0;
          // AI Opponent Movement
          if (phase === 'RALLY') {
            aiReactionTimer -= dt;
            if (aiReactionTimer <= 0) {
              aiReactionTimer = aiCfg.reactionDelay;
              if (ball.vy < 0) {
                const timeToReach = Math.max(0.05, (p2.y - ball.y) / ball.vy);
                const predictedX = ball.x + ball.vx * Math.min(0.65, timeToReach);
                const noise = (Math.random() - 0.5) * aiCfg.errorMargin;
                aiTargetX = Math.max(COURT_LEFT + 12, Math.min(COURT_RIGHT - 12, predictedX + noise));
              } else {
                aiTargetX = CENTER_X;
              }
            }
            const targetY = ball.vy < 0 && ball.y < SERVE_TOP_Y ? Math.max(COURT_TOP + 6, ball.y - 14) : COURT_TOP + 12;
            const diffX = aiTargetX - p2.x;
            const diffY = targetY - p2.y;
            if (Math.abs(diffX) > 6) {
              const stepX = Math.sign(diffX) * Math.min(Math.abs(diffX), aiCfg.speed * dt);
              p2.x += stepX;
              p2.vx = stepX / dt;
            }
            if (Math.abs(diffY) > 6) {
              const stepY = Math.sign(diffY) * Math.min(Math.abs(diffY), aiCfg.speed * 0.72 * dt);
              p2.y += stepY;
              p2.vy = stepY / dt;
            }
          }
        }

        // Handle Serve Wait
        if (phase === 'SERVE_WAIT') {
          if (server === 1 && (p1SwingJustPressed || p1LobJustPressed)) {
            p1.swingTimer = 0.26;
            p1.swingType = p1LobJustPressed ? 'normal' : 'power';
            launchServe(1, p1SwingJustPressed && inp1.up);
          } else if (server === 2) {
            if (settings.playMode === 'local_2p') {
              if (p2SwingJustPressed || p2LobJustPressed) {
                p2.swingTimer = 0.26;
                p2.swingType = 'power';
                launchServe(2, p2SwingJustPressed && inp2.down);
              }
            } else {
              aiServeDelay -= dt;
              if (aiServeDelay <= 0) {
                p2.swingTimer = 0.26;
                p2.swingType = 'normal';
                launchServe(2, Math.random() < aiCfg.powerChance);
              }
            }
          }
        } else if (phase === 'RALLY') {
          // Trigger swing timers
          if (p1SwingJustPressed || p1LobJustPressed) {
            p1.swingTimer = 0.26;
            p1.swingType = p1LobJustPressed ? 'lob' : 'normal';
          }
          if (settings.playMode === 'local_2p' && (p2SwingJustPressed || p2LobJustPressed)) {
            p2.swingTimer = 0.26;
            p2.swingType = p2LobJustPressed ? 'lob' : 'normal';
          }

          // Check P1 Hit (generous forgiving racket reach)
          if (p1.swingTimer > 0 && ball.lastHitter === 2 && ball.y >= NET_Y - 12) {
            const dist = Math.hypot(ball.x - p1.x, ball.y - p1.y);
            if (dist <= 68 && ball.z <= 92) {
              const steerX = (inp1.right ? 1 : 0) - (inp1.left ? 1 : 0);
              const steerY = (inp1.down ? 1 : 0) - (inp1.up ? 1 : 0);
              hitBall(1, steerX, steerY, p1.swingType === 'lob');
            }
          }

          // Check P2 / AI Hit
          if (ball.lastHitter === 1 && ball.y <= NET_Y + 12) {
            const dist2 = Math.hypot(ball.x - p2.x, ball.y - p2.y);
            if (settings.playMode === 'local_2p') {
              if (p2.swingTimer > 0 && dist2 <= 68 && ball.z <= 92) {
                const steerX = (inp2.right ? 1 : 0) - (inp2.left ? 1 : 0);
                const steerY = (inp2.down ? 1 : 0) - (inp2.up ? 1 : 0);
                hitBall(2, steerX, steerY, p2.swingType === 'lob');
              }
            } else if (dist2 <= 50 && ball.z <= 80) {
              p2.swingTimer = 0.26;
              const steerX =
                p1.x > CENTER_X
                  ? -0.5 - Math.random() * 0.25
                  : 0.5 + Math.random() * 0.25;
              const useLob = p1.y < SERVE_BOTTOM_Y - 25 && Math.random() < 0.3;
              hitBall(2, steerX, Math.random() < aiCfg.powerChance ? 0.45 : 0, useLob);
            }
          }

          // Update Ball Physics
          const prevY = ball.y;
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          ball.z += ball.vz * dt;
          ball.vz += -820 * dt;

          trail.push({ x: ball.x, y: ball.y, z: Math.max(0, ball.z), isPower: ball.isPower });
          if (trail.length > 10) trail.shift();

          // Net collision check
          const crossedNet =
            (prevY < NET_Y && ball.y >= NET_Y) || (prevY > NET_Y && ball.y <= NET_Y);
          if (crossedNet && ball.z < NET_HEIGHT) {
            tennisAudio.playNetHit();
            ball.vx *= 0.2;
            ball.vy *= -0.15;
            const winner = ball.lastHitter === 1 ? 2 : 1;
            awardPoint(winner, 'NET!', '공이 네트에 걸렸습니다', '#F87171');
          }

          // Court Bounce check
          if (ball.z <= 0 && phase === 'RALLY') {
            ball.z = 0;
            ball.vz = Math.max(150, Math.abs(ball.vz) * surface.bounceFactor);
            ball.vx *= 0.96;
            ball.vy *= 0.96;
            ball.bouncesOnSide += 1;

            const insideSingles =
              ball.x >= COURT_LEFT - 4 &&
              ball.x <= COURT_RIGHT + 4 &&
              ball.y >= COURT_TOP - 4 &&
              ball.y <= COURT_BOTTOM + 4;

            const landedOnOpponentSide =
              (ball.lastHitter === 1 && ball.y < NET_Y) ||
              (ball.lastHitter === 2 && ball.y > NET_Y);

            bounceMarks.push({
              x: ball.x,
              y: ball.y,
              life: 1.4,
              isOut: ball.bouncesOnSide === 1 && (!insideSingles || !landedOnOpponentSide),
            });

            tennisAudio.playBounce();

            if (ball.bouncesOnSide === 1) {
              if (!insideSingles || !landedOnOpponentSide) {
                const winner = ball.lastHitter === 1 ? 2 : 1;
                awardPoint(winner, 'OUT!', '라인 밖으로 벗어났습니다', '#EF4444');
              }
            } else if (ball.bouncesOnSide >= 2) {
              const winner = ball.lastHitter;
              awardPoint(
                winner,
                rallyCount <= 1 ? 'ACE!' : 'WINNER!',
                '투 바운드 득점 성공',
                '#10B981'
              );
            }
          }
        } else if (phase === 'POINT_OVER') {
          pointOverTimer -= dt;
          if (pointOverTimer <= 0) {
            const matchEnded =
              p1Games >= settings.gamesToWin || p2Games >= settings.gamesToWin;
            if (!matchEnded) {
              setupServePositions();
              syncHud(null);
            }
          }
        }
      }

      renderTennisCourt(ctx, {
        surfaceId: settings.surface,
        animTime,
        p1,
        p2,
        ball,
        trail,
        bounceMarks,
        callout,
        serveHint:
          phase === 'SERVE_WAIT' && server === 1
            ? 'Space 또는 스윙 버튼을 눌러 서브하세요'
            : phase === 'SERVE_WAIT' && server === 2 && settings.playMode === 'local_2p'
              ? 'P2: Enter 키를 눌러 서브하세요'
              : null,
      });

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [settings, runKey, p1InputRef, p2InputRef]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      className="w-full h-auto block select-none"
    />
  );
}
