'use client';
import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { DEFAULTS, PRESETS, type CharacterParams } from '@/lib/params';
import type { ViewName } from '@/components/CharacterScene';

const CharacterScene = dynamic(() => import('@/components/CharacterScene'), { ssr: false });

const SWATCHES: Record<string, string[]> = {
  jeans: ['#2e4a73', '#14161c', '#5b7fa6', '#3c3f45', '#6b4a2f', '#7a2436'],
  top: ['#e8e2d6', '#c1272d', '#14161c', '#1f6f5b', '#d8b36a', '#33548f'],
  hairColor: ['#241612', '#0d0d10', '#5a3620', '#a66a35', '#c9ccd4', '#7a2436'],
  skin: ['#8a5638', '#a96f47', '#c98a64', '#dfa97e', '#f0c39c'],
};

function Slider({ label, k, min, max, step, p, set, fmt }: any) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-[13px]">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono text-[12px] text-amber-200/90">{fmt ? fmt(p[k]) : Number(p[k]).toFixed(2)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={p[k]} onChange={e => set(k, Number(e.target.value))} aria-label={label} />
    </label>
  );
}

function Swatches({ label, k, p, set }: any) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono text-[12px] text-amber-200/90">{p[k]}</span>
      </div>
      <div className="flex items-center gap-2">
        {SWATCHES[k].map((c: string) => (
          <button key={c} onClick={() => set(k, c)} aria-label={`${label} ${c}`}
            className={`h-7 w-7 rounded-full border-2 transition ${p[k] === c ? 'border-amber-300 scale-110' : 'border-white/15 hover:border-white/40'}`}
            style={{ background: c }} />
        ))}
        <input type="color" value={p[k]} onChange={e => set(k, e.target.value)} aria-label={`${label} custom colour`}
          className="h-7 w-9 cursor-pointer rounded-md border border-white/15 bg-transparent p-0.5" />
      </div>
    </div>
  );
}

export default function Page() {
  const [p, setP] = useState<CharacterParams>(DEFAULTS);
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState<ViewName>('three-quarter');
  const [viewTick, setViewTick] = useState(0);
  const [activePreset, setActivePreset] = useState(0);
  const set = (k: keyof CharacterParams, v: any) => { setP(prev => ({ ...prev, [k]: v })); setActivePreset(-1); };
  const code = useMemo(() => {
    const rows: [string, string][] = [
      ['jeans', `'${p.jeans}'`], ['top', `'${p.top}'`], ['hair', `'${p.hairColor}'`], ['skin', `'${p.skin}'`],
      ['hairLength', p.hairLength.toFixed(2)], ['height', p.height.toFixed(2)], ['build', p.build.toFixed(2)],
      ['stride', p.stride.toFixed(2)], ['speed', p.speed.toFixed(2)], ['armSwing', p.armSwing.toFixed(2)],
      ['hipSway', p.hipSway.toFixed(2)], ['bounce', p.bounce.toFixed(2)], ['lean', p.lean.toFixed(2)],
    ];
    return rows;
  }, [p]);

  return (
    <main className="mx-auto flex min-h-screen max-w-[1500px] flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* viewport */}
      <section className="relative h-[62vh] shrink-0 overflow-hidden lg:h-auto lg:flex-1"
        style={{ background: 'radial-gradient(1100px 620px at 50% 18%, #1c2738 0%, #0b0e13 62%)' }}>
        <CharacterScene params={p} playing={playing} view={view} viewTick={viewTick} />
        <header className="pointer-events-none absolute left-0 right-0 top-0 flex items-start justify-between p-5 sm:p-7">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-amber-200/80">Codeform Studio</p>
            <h1 className="mt-1 text-3xl font-extrabold leading-none tracking-tight sm:text-4xl">She is only<br />numbers<span className="text-amber-300">.</span></h1>
            <p className="mt-2 max-w-[300px] text-[13px] leading-relaxed text-slate-400">No 3D model file. Body, jeans, top and hair are built piece by piece in code. Change a number — she changes.</p>
          </div>
          <span className="hidden rounded-full border border-white/15 bg-black/30 px-3 py-1.5 font-mono text-[11px] text-slate-300 sm:block">model file: none</span>
        </header>
        <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center gap-2 sm:left-7">
          <button onClick={() => setPlaying(!playing)} className="rounded-full bg-amber-300 px-5 py-2.5 text-sm font-bold text-black transition hover:bg-amber-200">
            {playing ? '❚❚ Pause walk' : '▶ Play walk'}
          </button>
          {(['front', 'three-quarter', 'side', 'close'] as ViewName[]).map(v => (
            <button key={v} onClick={() => { setView(v); setViewTick(t => t + 1); }}
              className={`rounded-full border px-4 py-2.5 text-sm font-medium capitalize backdrop-blur transition ${view === v ? 'border-amber-300/70 bg-amber-300/15 text-amber-100' : 'border-white/15 bg-black/30 text-slate-300 hover:border-white/35'}`}>
              {v.replace('-', ' ')}
            </button>
          ))}
          <span className="ml-auto hidden font-mono text-[11px] text-slate-500 md:block">drag to orbit · scroll to zoom</span>
        </div>
      </section>

      {/* controls */}
      <aside className="w-full shrink-0 border-t border-white/10 bg-[#0e131c] lg:h-full lg:w-[392px] lg:overflow-y-auto lg:border-l lg:border-t-0">
        <div className="space-y-7 p-5 sm:p-6">
          <section>
            <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.28em] text-slate-400">Reel sequence — presets</h2>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((preset, i) => (
                <button key={preset.name} onClick={() => { setP(prev => ({ ...prev, ...preset.patch })); setActivePreset(i); }}
                  className={`rounded-xl border p-3 text-left transition ${activePreset === i ? 'border-amber-300/70 bg-amber-300/10' : 'border-white/10 bg-white/[0.03] hover:border-white/25'}`}>
                  <span className="block text-[13px] font-semibold">{preset.name}</span>
                  <span className="mt-0.5 block font-mono text-[11px] text-slate-500">{preset.note}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-400">Wardrobe &amp; hair</h2>
            <Swatches label="Jeans" k="jeans" p={p} set={set} />
            <Swatches label="Top" k="top" p={p} set={set} />
            <Swatches label="Hair colour" k="hairColor" p={p} set={set} />
            <Swatches label="Skin tone" k="skin" p={p} set={set} />
            <Slider label="Hair length" k="hairLength" min={0} max={1} step={0.01} p={p} set={set} />
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-400">Body — the table of numbers</h2>
            <Slider label="Height" k="height" min={0.9} max={1.1} step={0.005} p={p} set={set} fmt={(v: number) => `${Math.round(172 * v)} cm`} />
            <Slider label="Build" k="build" min={0.82} max={1.22} step={0.01} p={p} set={set} />
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-400">Walk — six numbers</h2>
            <Slider label="Stride" k="stride" min={0} max={1} step={0.01} p={p} set={set} />
            <Slider label="Speed" k="speed" min={0.3} max={1.8} step={0.01} p={p} set={set} />
            <Slider label="Arm swing" k="armSwing" min={0} max={1} step={0.01} p={p} set={set} />
            <Slider label="Hip sway" k="hipSway" min={0} max={1} step={0.01} p={p} set={set} />
            <Slider label="Bounce" k="bounce" min={0} max={1} step={0.01} p={p} set={set} />
            <Slider label="Lean" k="lean" min={-0.4} max={0.8} step={0.01} p={p} set={set} />
          </section>

          <section>
            <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.28em] text-slate-400">Live parameter table</h2>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-[12.5px] leading-6 text-slate-300">
              <span className="text-slate-500">{'// no .glb, no .fbx — just this\n'}</span>
              <span className="text-sky-300">const</span> she = {'{\n'}
              {code.map(([k, v]) => <span key={k}>{'  '}<span className="text-slate-400">{k}</span>: <span className="text-amber-200">{v}</span>,{'\n'}</span>)}
              {'}'}
            </pre>
            <button onClick={() => { setP(DEFAULTS); setActivePreset(0); }}
              className="mt-3 w-full rounded-full border border-white/15 py-2.5 text-sm font-medium text-slate-200 transition hover:border-white/40">
              Reset to base numbers
            </button>
            <p className="mt-4 text-[12px] leading-relaxed text-slate-500">
              Built entirely from Three.js geometry in code — procedural skin, denim and cloth shading, studio lighting and a numeric walk cycle. Stylised-realistic, not a photoreal human.
            </p>
          </section>
        </div>
      </aside>
    </main>
  );
}
