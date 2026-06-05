'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

export type PublicVertical =
  | 'finance'
  | 'legal'
  | 'insurance'
  | 'commercial_real_estate'
  | 'residential_real_estate'
  | 'consulting'
  | 'marketing'
  | 'business';

export interface PublicBenchmarkRun {
  run_id: string;
  run_date: string;
  prompts_total: number;
  cyrenza_win_rate: number;
  claude_win_rate: number;
  gpt5_win_rate: number;
  delta_vs_best_competitor: number;
}

export interface PublicBenchmarkDimension {
  dimension: string;
  cyrenza_win_rate: number;
  claude_win_rate: number;
  gpt5_win_rate: number;
}

export interface PublicBenchmarkPayload {
  vertical: PublicVertical;
  latest: PublicBenchmarkRun | null;
  history: PublicBenchmarkRun[];
  dimensions: PublicBenchmarkDimension[];
  methodology_url?: string;
}

interface BenchmarksViewProps {
  vertical: PublicVertical;
  title: string;
  tagline: string;
  description: string;
  payload: PublicBenchmarkPayload | null;
}

const MODEL_COLORS = {
  cyrenza: '#000000',
  claude: '#B58960',
  gpt5: '#5B8EDE',
} as const;

function formatPct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function formatDelta(v: number) {
  const pct = Math.round(v * 100);
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct} pts`;
}

export default function BenchmarksView({
  title,
  tagline,
  description,
  payload,
}: BenchmarksViewProps) {
  const latest = payload?.latest ?? null;
  const dimensions = payload?.dimensions ?? [];

  const leaderboard = latest
    ? [
        { model: 'Cyrenza', winRate: latest.cyrenza_win_rate, color: MODEL_COLORS.cyrenza },
        { model: 'Claude', winRate: latest.claude_win_rate, color: MODEL_COLORS.claude },
        { model: 'GPT-5', winRate: latest.gpt5_win_rate, color: MODEL_COLORS.gpt5 },
      ].sort((a, b) => b.winRate - a.winRate)
    : [];

  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 pt-40 pb-16">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <p className="text-sm font-normal tracking-[-0.07em] text-gray-500 mb-4 uppercase">
            Benchmarks
          </p>
          <h1
            className="text-4xl md:text-6xl font-normal tracking-[-0.07em] text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h1>
          <p className="mt-6 text-xl md:text-2xl font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {tagline}
          </p>
          <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-600 max-w-3xl leading-relaxed">
            {description}
          </p>
          {latest && (
            <p className="mt-4 text-sm font-normal tracking-[-0.07em] text-gray-500">
              Latest run {new Date(latest.run_date).toLocaleDateString()} —{' '}
              {latest.prompts_total.toLocaleString()} prompts
            </p>
          )}
        </div>
      </div>

      {/* Leaderboard */}
      <section className="w-full pb-16 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <h2
            className="text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight mb-8"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Leaderboard
          </h2>
          {latest ? (
            <div className="border-t border-gray-200">
              <div className="grid grid-cols-[1fr,auto,auto] gap-6 md:gap-12 py-4 border-b border-gray-200 text-xs tracking-[-0.07em] text-gray-500 uppercase">
                <span>Model</span>
                <span className="text-right">Win rate</span>
                <span className="text-right">Gap vs. leader</span>
              </div>
              {leaderboard.map((entry, index) => {
                const gap = index === 0 ? 0 : entry.winRate - leaderboard[0].winRate;
                return (
                  <div
                    key={entry.model}
                    className="grid grid-cols-[1fr,auto,auto] gap-6 md:gap-12 py-6 border-b border-gray-200 items-center"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-sm tabular-nums text-gray-400">
                        {index + 1}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: entry.color }}
                      />
                      <span className="text-lg md:text-xl font-normal tracking-[-0.07em] text-black">
                        {entry.model}
                      </span>
                    </div>
                    <span className="text-lg md:text-xl tabular-nums tracking-[-0.07em] text-black text-right">
                      {formatPct(entry.winRate)}
                    </span>
                    <span className="text-sm tabular-nums tracking-[-0.07em] text-gray-500 text-right">
                      {index === 0 ? '—' : formatDelta(gap)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 border-t border-b border-gray-200 text-center">
              <p className="text-lg font-normal tracking-[-0.07em] text-gray-500">
                A new benchmark run is being scored. Check back shortly.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* By-dimension chart */}
      {dimensions.length > 0 && (
        <section className="w-full py-16 bg-[#F5F5F5]">
          <div className="max-w-[85rem] mx-auto px-4 md:px-6">
            <h2
              className="text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight mb-3"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              By dimension
            </h2>
            <p className="text-base md:text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl mb-8">
              Win rates are scored blind by independent evaluators against a standard
              rubric: factuality, traceability, domain depth, and actionability.
            </p>
            <div className="bg-white rounded-lg p-4 md:p-6">
              <div className="w-full h-80 md:h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dimensions}
                    margin={{ top: 12, right: 12, bottom: 24, left: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E5E7EB"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="dimension"
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 1]}
                      tickFormatter={formatPct}
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      formatter={(value) =>
                        formatPct(typeof value === 'number' ? value : Number(value ?? 0))
                      }
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #E5E7EB',
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar dataKey="cyrenza_win_rate" name="Cyrenza" radius={[2, 2, 0, 0]}>
                      {dimensions.map((_, i) => (
                        <Cell key={`c-${i}`} fill={MODEL_COLORS.cyrenza} />
                      ))}
                    </Bar>
                    <Bar dataKey="claude_win_rate" name="Claude" radius={[2, 2, 0, 0]}>
                      {dimensions.map((_, i) => (
                        <Cell key={`cl-${i}`} fill={MODEL_COLORS.claude} />
                      ))}
                    </Bar>
                    <Bar dataKey="gpt5_win_rate" name="GPT-5" radius={[2, 2, 0, 0]}>
                      {dimensions.map((_, i) => (
                        <Cell key={`g-${i}`} fill={MODEL_COLORS.gpt5} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Methodology */}
      <section className="w-full py-16 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <h2
            className="text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight mb-6"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Methodology
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-normal tracking-[-0.07em] text-black">
                Blind evaluation
              </h3>
              <p className="mt-3 text-base font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                Human reviewers score responses without seeing which model produced
                them. Rubric and prompt set are published alongside each run.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-normal tracking-[-0.07em] text-black">
                Real tasks
              </h3>
              <p className="mt-3 text-base font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                Prompts are drawn from the actual work regulated teams do — pulled
                and redacted from production. Not MMLU, not invented toy tasks.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-normal tracking-[-0.07em] text-black">
                Reproducible
              </h3>
              <p className="mt-3 text-base font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                Each run, prompt set, model version, and evaluator rubric is
                versioned and auditable. Results refresh quarterly.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
}
