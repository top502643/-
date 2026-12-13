export function formatKRW(amount: number, compact = true): string {
  const safe = Math.max(0, Math.floor(amount));
  if (!compact || safe < 10_000) {
    return `₩${safe.toLocaleString('ko-KR')}`;
  }

  const units = [
    { value: 1e16, suffix: '경' },
    { value: 1e12, suffix: '조' },
    { value: 1e8, suffix: '억' },
    { value: 1e4, suffix: '만' },
  ];

  for (const unit of units) {
    if (safe >= unit.value) {
      const major = Math.floor(safe / unit.value);
      const remainder = Math.floor((safe % unit.value) / (unit.value / 100));
      if (remainder > 0 && major < 1000) {
        const decimal = (safe / unit.value).toFixed(2).replace(/\.?0+$/, '');
        return `${decimal}${unit.suffix}원`;
      }
      return `${major.toLocaleString('ko-KR')}${unit.suffix}원`;
    }
  }

  return `₩${safe.toLocaleString('ko-KR')}`;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;

  if (hrs > 0) {
    return `${hrs}시간 ${mins}분`;
  }
  if (mins > 0) {
    return `${mins}분 ${secs}초`;
  }
  return `${secs}초`;
}
