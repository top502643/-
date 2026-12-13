import indexHtmlRaw from '../../index.html?raw';
import packageJsonRaw from '../../package.json?raw';
import tsconfigRaw from '../../tsconfig.json?raw';
import viteConfigRaw from '../../vite.config.ts?raw';
import appRaw from '../App.tsx?raw';
import tennisCanvasRaw from '../components/TennisCanvas.tsx?raw';
import tennisOverlaysRaw from '../components/TennisOverlays.tsx?raw';
import tennisScoreboardRaw from '../components/TennisScoreboard.tsx?raw';
import tennisTitleScreenRaw from '../components/TennisTitleScreen.tsx?raw';
import tennisConfigRaw from '../data/tennisConfig.ts?raw';
import { TENNIS_HERO_IMAGE } from '../data/tennisConfig';
import tennisRendererRaw from '../game/tennisRenderer.ts?raw';
import indexCssRaw from '../index.css?raw';
import mainTsxRaw from '../main.tsx?raw';
import tennisTypesRaw from '../types/tennis.ts?raw';
import tennisAudioRaw from '../utils/tennisAudio.ts?raw';

interface ZipEntryInput {
  name: string;
  data: Uint8Array;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression method: 0 (STORE)
    lv.setUint16(10, 0, true); // File mod time
    lv.setUint16(12, 0x5421, true); // File mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central file header signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression: STORE
    cv.setUint16(12, 0, true); // Mod time
    cv.setUint16(14, 0x5421, true); // Mod date
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra field length
    cv.setUint16(32, 0, true); // File comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal attributes
    cv.setUint32(38, 0, true); // External attributes
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  let centralSize = 0;
  for (const part of centralParts) {
    centralSize += part.length;
  }

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], {
    type: 'application/zip',
  });
}

const README_TEXT = `# 그랜드 슬램 테니스 (Grand Slam Tennis)

## 실행 방법
1. 의존성 설치
   npm install
2. 개발 서버 실행
   npm run dev
3. 프로덕션 빌드
   npm run build

## 주요 파일 구조
- src/App.tsx : 게임 상태 머신 및 키보드/터치 입력 관리
- src/components/TennisCanvas.tsx : 60fps 테니스 물리, AI 상대, 점수 판정
- src/game/tennisRenderer.ts : 3D 원근 코트, 네트, 관중석, 선수 렌더링
- src/data/tennisConfig.ts : 코트 표면(하드/클레이/잔디), 난이도, 규격 설정
- src/utils/tennisAudio.ts : Web Audio API 테니스 효과음 합성 엔진
`;

export async function downloadTennisSourceZip(): Promise<void> {
  const encoder = new TextEncoder();
  const textFiles: Array<[string, string]> = [
    ['README.md', README_TEXT],
    ['index.html', indexHtmlRaw],
    ['package.json', packageJsonRaw],
    ['tsconfig.json', tsconfigRaw],
    ['vite.config.ts', viteConfigRaw],
    ['src/main.tsx', mainTsxRaw],
    ['src/index.css', indexCssRaw],
    ['src/App.tsx', appRaw],
    ['src/types/tennis.ts', tennisTypesRaw],
    ['src/data/tennisConfig.ts', tennisConfigRaw],
    ['src/utils/tennisAudio.ts', tennisAudioRaw],
    ['src/game/tennisRenderer.ts', tennisRendererRaw],
    ['src/components/TennisCanvas.tsx', tennisCanvasRaw],
    ['src/components/TennisTitleScreen.tsx', tennisTitleScreenRaw],
    ['src/components/TennisScoreboard.tsx', tennisScoreboardRaw],
    ['src/components/TennisOverlays.tsx', tennisOverlaysRaw],
  ];

  const entries: ZipEntryInput[] = textFiles.map(([name, content]) => ({
    name,
    data: encoder.encode(content),
  }));

  // Also bundle the stadium hero banner image if reachable
  try {
    const res = await fetch(TENNIS_HERO_IMAGE);
    if (res.ok) {
      const buf = await res.arrayBuffer();
      const cleanPath = TENNIS_HERO_IMAGE.replace(/^\//, '');
      entries.push({ name: cleanPath, data: new Uint8Array(buf) });
    }
  } catch {
    // Fallback works automatically if image fetch fails
  }

  const blob = buildZipBlob(entries);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'grand-slam-tennis-source.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
