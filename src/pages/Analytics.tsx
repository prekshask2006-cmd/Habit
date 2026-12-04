import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { useHabits } from '../context/HabitContext';
import { calculateAnalytics } from '../utils/habitCalculations';

type TimeRange = '7d' | '30d' | '90d';

const TIME_RANGES: { id: TimeRange; label: string; days: number }[] = [
  { id: '7d', label: 'Last 7 Days', days: 7 },
  { id: '30d', label: 'Last 30 Days', days: 30 },
  { id: '90d', label: 'Last 90 Days', days: 90 },
];

export const Analytics: React.FC = () => {
  const {
    state: { habits, logs },
    todayIso,
  } = useHabits();

  const [range, setRange] = useState<TimeRange>('30d');
  const rangeDays = TIME_RANGES.find((r) => r.id === range)?.days ?? 30;

  const analytics = useMemo(
    () => calculateAnalytics(habits, logs, todayIso, rangeDays),
    [habits, logs, todayIso, rangeDays]
  );

  if (habits.length === 0) {
    return (
      <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <section className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Analytics
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track your long-term consistency, streaks, and habit momentum.
          </p>
        </section>

        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-12 text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-soft-lavender text-primary-ink flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]">bar_chart</span>
          </div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            Insufficient data for analytics
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-md">
            Create habits and log daily completions to unlock weekly charts, 6-month trends, category breakdowns, and your activity heatmap.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Analytics
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track your long-term consistency, streaks, and habit momentum.
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-md bg-surface-container-low border border-outline-variant self-start sm:self-auto"
          role="group"
          aria-label="Analytics timeframe"
        >
          {TIME_RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                range === item.id
                  ? 'bg-surface-container-lowest text-primary-ink shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* 4 Summary Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <StatCard
          title="Overall Consistency"
          value={`${analytics.overallRate}%`}
          icon="analytics"
          subtitleClass={analytics.priorDelta >= 0 ? 'text-success' : 'text-on-surface-variant'}
          subtitle={
            <>
              <span className="material-symbols-outlined text-[16px]">
                {analytics.priorDelta >= 0 ? 'trending_up' : 'trending_down'}
              </span>
              <span>
                {analytics.priorDelta >= 0 ? '+' : ''}
                {analytics.priorDelta}% vs prior {rangeDays} days
              </span>
            </>
          }
        />

        <StatCard
          title="Best-Performing Habit"
          value={analytics.bestHabitName}
          icon="workspace_premium"
          subtitleClass="text-primary-ink font-mono tabular-nums"
          subtitle={`${analytics.bestHabitRate}% completion rate`}
        />

        <StatCard
          title="Longest Streak"
          value={`${analytics.longestStreak} Days`}
          icon="local_fire_department"
          iconBgClass="bg-warning-container text-warning"
          subtitle={analytics.longestStreakHabit}
        />

        <StatCard
          title="Total Completed"
          value={analytics.totalCheckins}
          icon="task_alt"
          iconBgClass="bg-success-container text-success"
          subtitle={`Check-ins in last ${rangeDays} days`}
        />
      </section>

      {/* Weekly & Monthly Charts (Recharts) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Completion Recharts BarChart */}
        <article className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Weekly Completion
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Daily completion rate (%) this week
              </p>
            </div>
            <span className="font-mono text-mono-md text-primary-ink tabular-nums">
              Avg {analytics.weeklyAverage}%
            </span>
          </div>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.weeklySeries}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="var(--hf-outline-variant)"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--hf-on-surface-variant)', fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--hf-on-surface-variant)', fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  cursor={{ fill: 'var(--hf-surface-container-low)' }}
                  contentStyle={{
                    backgroundColor: 'var(--hf-surface-container-lowest)',
                    borderColor: 'var(--hf-outline-variant)',
                    borderRadius: '10px',
                    color: 'var(--hf-on-surface)',
                    fontSize: '13px',
                  }}
                  formatter={(value, _name, item) => {
                    const payload = (item as { payload?: { completed: number; scheduled: number; isFuture: boolean } })?.payload;
                    if (payload?.isFuture) return ['Upcoming', 'Status'];
                    return [
                      `${String(value ?? 0)}% (${payload?.completed ?? 0}/${payload?.scheduled ?? 0})`,
                      'Completion',
                    ];
                  }}
                />
                <Bar dataKey="rate" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {analytics.weeklySeries.map((entry) => (
                    <Cell
                      key={entry.iso}
                      fill={
                        entry.isFuture
                          ? 'var(--hf-surface-container-high)'
                          : entry.isToday
                          ? 'var(--hf-primary-container)'
                          : entry.rate === 100
                          ? 'var(--hf-primary)'
                          : 'var(--hf-deep-violet)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Monthly Completion Trend Recharts AreaChart */}
        <article className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Monthly Completion Trend
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                6-month consistency trajectory
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-success-container text-on-success-container font-label text-label-md tabular-nums">
              {analytics.monthlyGrowth >= 0 ? `+${analytics.monthlyGrowth}%` : `${analytics.monthlyGrowth}%`}
            </span>
          </div>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analytics.monthlySeries}
                margin={{ top: 8, right: 12, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="monthlyTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7257E8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#7257E8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="var(--hf-outline-variant)"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--hf-on-surface-variant)', fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--hf-on-surface-variant)', fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--hf-surface-container-lowest)',
                    borderColor: 'var(--hf-outline-variant)',
                    borderRadius: '10px',
                    color: 'var(--hf-on-surface)',
                    fontSize: '13px',
                  }}
                  formatter={(value) => [`${String(value ?? 0)}%`, 'Consistency']}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#7257E8"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#monthlyTrendFill)"
                  dot={{ r: 4.5, fill: '#FFFFFF', stroke: '#7257E8', strokeWidth: 2.5 }}
                  activeDot={{ r: 6, fill: '#7257E8', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Category Breakdown & Daily Activity Heatmap */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-5 p-6 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Category Breakdown
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Completion rate by habit category
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {analytics.categoryPerformance.map((item) => (
              <div key={item.category} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-body-md">
                  <span className="text-on-surface font-medium">
                    {item.category} ({item.count})
                  </span>
                  <span className="font-mono text-primary-ink tabular-nums">
                    {item.rate}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-soft-lavender overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary-container transition-all duration-200"
                    style={{ width: `${item.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-7 p-6 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Daily Activity Heatmap
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                12-week habit completion intensity
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
              <span>Less</span>
              <span className="w-3.5 h-3.5 rounded-sm bg-surface-container" />
              <span className="w-3.5 h-3.5 rounded-sm bg-lavender-tint" />
              <span className="w-3.5 h-3.5 rounded-sm bg-primary-container/60" />
              <span className="w-3.5 h-3.5 rounded-sm bg-primary" />
              <span>More</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-2">
            {analytics.heatmapWeeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((cell) => {
                  const bgClass =
                    cell.level === 3
                      ? 'bg-primary'
                      : cell.level === 2
                      ? 'bg-primary-container/60'
                      : cell.level === 1
                      ? 'bg-lavender-tint'
                      : 'bg-surface-container';
                  return (
                    <div
                      key={cell.iso}
                      title={
                        cell.future
                          ? `${cell.iso}: Upcoming`
                          : `${cell.iso}: ${cell.completed}/${cell.scheduled} scheduled habits`
                      }
                      className={`w-full aspect-square rounded-sm ${bgClass} ${
                        cell.iso === todayIso ? 'ring-2 ring-primary ring-offset-1' : ''
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
};
