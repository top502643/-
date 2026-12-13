import type { ChallengeMode, ChallengeModeId, GradeResult } from '../types/stopwatch';

export const CHALLENGE_MODES: ChallengeMode[] = [
  {
    id: 'classic10',
    label: '10.00초 클래식',
    targetSeconds: 10.0,
    blindAfterSeconds: 3.0,
    description: '3.00초 뒤 숫자가 가려집니다. 머릿속으로 10초를 세어 정확히 멈추세요.',
  },
  {
    id: 'speed5',
    label: '5.00초 스피드',
    targetSeconds: 5.0,
    blindAfterSeconds: 1.5,
    description: '1.50초 뒤 숫자가 가려집니다. 짧은 호흡과 순간 감각으로 5.00초에 멈추세요.',
  },
  {
    id: 'marathon15',
    label: '15.00초 마라톤',
    targetSeconds: 15.0,
    blindAfterSeconds: 4.0,
    description: '4.00초 뒤 숫자가 가려집니다. 길어진 공백 동안 흔들리지 않고 15.00초를 맞히세요.',
  },
];

export const SABOTAGE_PHRASES = [
  '지금 9.85초쯤 됐을걸요?',
  '방금 10초 넘긴 것 같은데...',
  '조금만 더 기다려 보세요!',
  '속도가 빨라지고 있습니다',
  '벌써 멈춰야 할 타이밍인가요?',
  '집중하세요... 8, 9, ...?',
];

export function getModeById(id: ChallengeModeId): ChallengeMode {
  return CHALLENGE_MODES.find((m) => m.id === id) ?? CHALLENGE_MODES[0];
}

export function evaluateGrade(absErrorSeconds: number): GradeResult {
  if (absErrorSeconds <= 0.01) {
    return {
      tier: 'S+',
      title: '신의 감각',
      comment: '오차 0.01초 이내! 인간 원자시계 수준입니다.',
      textColor: 'text-amber-300',
      barColor: 'bg-amber-400',
    };
  }
  if (absErrorSeconds <= 0.05) {
    return {
      tier: 'S',
      title: '절대 시계',
      comment: '오차 ±0.05초 이내! 완벽한 리듬감입니다.',
      textColor: 'text-emerald-400',
      barColor: 'bg-emerald-500',
    };
  }
  if (absErrorSeconds <= 0.15) {
    return {
      tier: 'A',
      title: '칼같은 손목',
      comment: '아주 날카로운 감각입니다. 조금만 더 다듬으면 S등급!',
      textColor: 'text-sky-400',
      barColor: 'bg-sky-500',
    };
  }
  if (absErrorSeconds <= 0.35) {
    return {
      tier: 'B',
      title: '준수한 리듬',
      comment: '꽤 안정적인 체내 시계를 가지고 있네요.',
      textColor: 'text-slate-200',
      barColor: 'bg-slate-400',
    };
  }
  if (absErrorSeconds <= 0.7) {
    return {
      tier: 'C',
      title: '아슬아슬 세이프',
      comment: '살짝 흔들렸습니다. 속으로 1초 박자를 일정하게 세어보세요.',
      textColor: 'text-orange-400',
      barColor: 'bg-orange-500',
    };
  }
  return {
    tier: 'D',
    title: '감각 재조정 필요',
    comment: '목표 시간과 거리가 멉니다. 다시 도전해 박자를 맞춰보세요.',
    textColor: 'text-red-400',
    barColor: 'bg-red-500',
  };
}
