import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Lang } from '@/i18n/ui';
import { labTools, type LabToolId } from '@/data/lab';

interface Props {
  lang: Lang;
}

/* ---------- WCAG Helpers ---------- */
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

/* ---------- CJK Typography Helper ---------- */
function polishCjkText(input: string, addSpacing: boolean, normalizePunct: boolean): string {
  let out = input;
  if (normalizePunct) {
    out = out
      .replace(/([\u4e00-\u9fff]),/g, '$1，')
      .replace(/([\u4e00-\u9fff])\.(?!\d)/g, '$1。')
      .replace(/([\u4e00-\u9fff])!/g, '$1！')
      .replace(/([\u4e00-\u9fff])\?/g, '$1？')
      .replace(/([\u4e00-\u9fff]):/g, '$1：')
      .replace(/([\u4e00-\u9fff]);/g, '$1；');
  }
  if (addSpacing) {
    out = out
      .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2')
      .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2');
  }
  return out;
}

/* ---------- Tool 1: Paper Palette ---------- */
const palettePresets = [
  { name: 'Archival', bg: '#FAF7F2', fg: '#1C1917', accent: '#B2432F' },
  { name: 'Warm Stone', bg: '#F2ECE1', fg: '#26211D', accent: '#8F5B28' },
  { name: 'Inkstone', bg: '#151412', fg: '#EDE8DF', accent: '#E07A5F' },
  { name: 'Blueprint', bg: '#F1F4F7', fg: '#182430', accent: '#25527A' },
];

function PaperPaletteTool({ lang }: { lang: Lang }) {
  const [bg, setBg] = useState('#FAF7F2');
  const [fg, setFg] = useState('#1C1917');
  const [accent, setAccent] = useState('#B2432F');
  const [copied, setCopied] = useState(false);

  const inkRatio = useMemo(() => contrastRatio(bg, fg), [bg, fg]);
  const accentRatio = useMemo(() => contrastRatio(bg, accent), [bg, accent]);

  const badge = (ratio: number) => {
    if (ratio >= 7) return { label: 'AAA', cls: 'text-emerald-700 dark:text-emerald-400' };
    if (ratio >= 4.5) return { label: 'AA', cls: 'text-emerald-700 dark:text-emerald-400' };
    if (ratio >= 3) return { label: 'AA Large', cls: 'text-amber-700 dark:text-amber-400' };
    return { label: 'Low', cls: 'text-rose-700 dark:text-rose-400' };
  };

  const cssOutput = `:root {\n  --paper-bg: ${bg};\n  --paper-ink: ${fg};\n  --paper-accent: ${accent};\n}`;

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(cssOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {palettePresets.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => {
              setBg(preset.bg);
              setFg(preset.fg);
              setAccent(preset.accent);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            <span className="flex items-center">
              <span
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: preset.bg }}
              />
              <span
                className="-ml-1 h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: preset.accent }}
              />
            </span>
            <span>{preset.name}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Controls */}
        <div className="space-y-4">
          {[
            {
              label: lang === 'zh' ? '纸张底色 (Paper)' : 'Paper surface',
              value: bg,
              setter: setBg,
            },
            {
              label: lang === 'zh' ? '正文墨色 (Ink)' : 'Body ink',
              value: fg,
              setter: setFg,
            },
            {
              label: lang === 'zh' ? '朱砂强调色 (Accent)' : 'Accent color',
              value: accent,
              setter: setAccent,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] px-3.5 py-2.5"
            >
              <span className="text-[13px] text-[var(--fg-muted)]">{item.label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => item.setter(e.target.value)}
                  className="w-20 rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-xs text-[var(--fg)] uppercase"
                />
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(item.value) ? item.value : '#000000'}
                  onChange={(e) => item.setter(e.target.value.toUpperCase())}
                  className="h-7 w-7 cursor-pointer rounded border border-[var(--border)] bg-transparent p-0"
                  aria-label={item.label}
                />
              </div>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)]/70 p-3">
              <div className="font-mono text-[10.5px] uppercase text-[var(--fg-subtle)]">
                Ink / Paper
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-xl font-medium text-[var(--fg)] tabular-nums">
                  {inkRatio.toFixed(2)}:1
                </span>
                <span className={`font-mono text-xs font-medium ${badge(inkRatio).cls}`}>
                  {badge(inkRatio).label}
                </span>
              </div>
            </div>
            <div className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)]/70 p-3">
              <div className="font-mono text-[10.5px] uppercase text-[var(--fg-subtle)]">
                Accent / Paper
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-xl font-medium text-[var(--fg)] tabular-nums">
                  {accentRatio.toFixed(2)}:1
                </span>
                <span className={`font-mono text-xs font-medium ${badge(accentRatio).cls}`}>
                  {badge(accentRatio).label}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={copyCss}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 py-2 font-mono text-xs text-[var(--fg)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>
              {copied
                ? lang === 'zh'
                  ? '已复制 CSS 变量'
                  : 'Copied CSS variables'
                : lang === 'zh'
                  ? '复制 CSS 变量'
                  : 'Copy CSS variables'}
            </span>
          </button>
        </div>

        {/* Live Specimen Preview */}
        <div
          className="flex flex-col justify-between rounded-lg border p-6 transition-colors"
          style={{ backgroundColor: bg, color: fg, borderColor: `${fg}22` }}
        >
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em]" style={{ opacity: 0.6 }}>
              SPECIMEN · NO. 01
            </p>
            <h4 className="mt-2 font-serif text-2xl font-medium leading-snug">
              {lang === 'zh' ? '纸张的温度与清晰度' : 'Warmth & optical clarity'}
            </h4>
            <p className="mt-2.5 text-[13.5px] leading-relaxed" style={{ opacity: 0.82 }}>
              {lang === 'zh'
                ? '好的配色不会抢走文字的注意力，而是在长时间阅读里提供稳定的对比与安静的秩序。'
                : 'A calm palette never competes with the words. It supports long reading sessions with honest contrast.'}
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t pt-3.5" style={{ borderColor: `${fg}22` }}>
            <span className="font-mono text-[11px]" style={{ opacity: 0.65 }}>
              2026.12.23
            </span>
            <span className="text-[13px] font-medium underline underline-offset-4" style={{ color: accent }}>
              {lang === 'zh' ? '阅读全文 →' : 'Read essay →'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tool 2: Ink Pomodoro ---------- */
const presets = [
  { id: 'focus', label: { zh: '专注 25m', en: 'Focus 25m' }, seconds: 25 * 60 },
  { id: 'deep', label: { zh: '深度 45m', en: 'Deep 45m' }, seconds: 45 * 60 },
  { id: 'break', label: { zh: '小憩 5m', en: 'Break 5m' }, seconds: 5 * 60 },
];

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.4);
  } catch {}
}

function InkPomodoroTool({ lang }: { lang: Lang }) {
  const [presetId, setPresetId] = useState('focus');
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [sessions, setSessions] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (presetId !== 'break') setSessions((s) => s + 1);
          if (soundOn) playChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, presetId, soundOn]);

  const selectPreset = (id: string, seconds: number) => {
    setRunning(false);
    setPresetId(id);
    setDuration(seconds);
    setRemaining(seconds);
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const progress = duration > 0 ? 1 - remaining / duration : 0;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p.id, p.seconds)}
            className={`rounded-full px-3.5 py-1 text-xs transition-colors ${
              presetId === p.id
                ? 'bg-[var(--fg)] font-medium text-[var(--bg)]'
                : 'border border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {p.label[lang]}
          </button>
        ))}
      </div>

      {/* Radial Ink Ring */}
      <div className="relative flex h-52 w-52 items-center justify-center">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="4"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.4s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-4xl font-medium tracking-tight text-[var(--fg)] tabular-nums">
            {mm}:{ss}
          </span>
          <span className="mt-1 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
            {lang === 'zh' ? `已完成 ${sessions} 轮` : `${sessions} completed`}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (remaining === 0) setRemaining(duration);
            setRunning((r) => !r);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--fg)] px-5 py-2 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>
            {running ? (lang === 'zh' ? '暂停' : 'Pause') : lang === 'zh' ? '开始' : 'Start'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setRemaining(duration);
          }}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
          aria-label={lang === 'zh' ? '重置' : 'Reset'}
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
          aria-label={lang === 'zh' ? '提示音开关' : 'Toggle chime'}
        >
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

/* ---------- Tool 3: CJK Typography Polisher ---------- */
const defaultSampleZh =
  '最近我在用Astro7重构个人站,顺手把React19和Tailwind4接了进来!排版上保留了暖白纸底色和1px细分割线,你觉得效果怎么样?';
const defaultSampleEn =
  '用Astro搭建个人站时,建议把静态页面和React组件拆开.这样首屏加载更快,后期维护MDX文章也更轻松!';

function CjkPolisherTool({ lang }: { lang: Lang }) {
  const [text, setText] = useState(lang === 'zh' ? defaultSampleZh : defaultSampleEn);
  const [addSpacing, setAddSpacing] = useState(true);
  const [normalizePunct, setNormalizePunct] = useState(true);
  const [copied, setCopied] = useState(false);

  const polished = useMemo(
    () => polishCjkText(text, addSpacing, normalizePunct),
    [text, addSpacing, normalizePunct]
  );

  const stats = useMemo(() => {
    const cjk = (polished.match(/[\u4e00-\u9fff]/g) || []).length;
    const words = polished
      .replace(/[\u4e00-\u9fff]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const chars = polished.length;
    const mins = Math.max(1, Math.round(cjk / 320 + words / 200));
    return { cjk, words, chars, mins };
  }, [polished]);

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(polished);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--fg-muted)]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={addSpacing}
              onChange={(e) => setAddSpacing(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>{lang === 'zh' ? '中英文间自动加空格' : 'Add CJK–Latin spacing'}</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={normalizePunct}
              onChange={(e) => setNormalizePunct(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>{lang === 'zh' ? '中文后标点全角化' : 'Normalize full-width punctuation'}</span>
          </label>
        </div>

        <button
          type="button"
          onClick={copyResult}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 py-1.5 text-xs text-[var(--fg)] transition-colors hover:bg-[var(--bg-elevated)]"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? (lang === 'zh' ? '已复制' : 'Copied') : lang === 'zh' ? '复制结果' : 'Copy'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
            {lang === 'zh' ? '原始草稿' : 'Draft input'}
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] p-3 text-[13.5px] leading-relaxed text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>
        <div>
          <div className="mb-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
            {lang === 'zh' ? '润色输出' : 'Polished output'}
          </div>
          <div className="min-h-[154px] rounded-md border border-[var(--border)] bg-[var(--bg-elevated)]/70 p-3 text-[13.5px] leading-relaxed text-[var(--fg)] whitespace-pre-wrap">
            {polished || (
              <span className="text-[var(--fg-subtle)]">
                {lang === 'zh' ? '在左侧输入内容…' : 'Type something on the left…'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-3 font-mono text-[11.5px] text-[var(--fg-subtle)] tabular-nums">
        <span>
          {lang === 'zh' ? '汉字' : 'CJK'}: {stats.cjk}
        </span>
        <span>
          {lang === 'zh' ? '英文词' : 'Words'}: {stats.words}
        </span>
        <span>
          {lang === 'zh' ? '字符' : 'Chars'}: {stats.chars}
        </span>
        <span>
          {lang === 'zh' ? `预计阅读 ~${stats.mins} 分钟` : `~${stats.mins} min read`}
        </span>
      </div>
    </div>
  );
}

/* ---------- Main Lab Workbench ---------- */
export default function LabWorkbench({ lang }: Props) {
  const [activeId, setActiveId] = useState<LabToolId>('paper-palette');

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace('#', '') as LabToolId;
      if (labTools.some((tool) => tool.id === hash)) {
        setActiveId(hash);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const currentTool = labTools.find((t) => t.id === activeId) ?? labTools[0];

  const handleSelect = (id: LabToolId) => {
    setActiveId(id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Tool Selector Shelf */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {labTools.map((tool) => {
          const active = tool.id === activeId;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => handleSelect(tool.id)}
              className={`rounded-lg border p-4 text-left transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--fg-subtle)]">
                <span>LAB {tool.index}</span>
                <span>{tool.updatedAt}</span>
              </div>
              <h2 className="mt-2 font-serif text-[1.1rem] font-medium text-[var(--fg)]">
                {tool.title[lang]}
              </h2>
              <p className="mt-1 text-[12px] text-[var(--fg-muted)]">{tool.subtitle[lang]}</p>
            </button>
          );
        })}
      </div>

      {/* Active Tool Canvas */}
      <section
        id={currentTool.id}
        className="paper-card rounded-xl p-5 sm:p-7"
      >
        <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3 w-3" />
              <span>
                LAB {currentTool.index} · {currentTool.subtitle[lang]}
              </span>
            </div>
            <h3 className="mt-1 font-serif text-2xl font-medium text-[var(--fg)]">
              {currentTool.title[lang]}
            </h3>
            <p className="mt-1 text-[13.5px] text-[var(--fg-muted)]">
              {currentTool.description[lang]}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {currentTool.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {activeId === 'paper-palette' && <PaperPaletteTool lang={lang} />}
        {activeId === 'ink-pomodoro' && <InkPomodoroTool lang={lang} />}
        {activeId === 'cjk-formatter' && <CjkPolisherTool lang={lang} />}
      </section>
    </div>
  );
}
