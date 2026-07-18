import { useState } from 'react'
import { useEarnings } from '../../hooks/useEarnings'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import Skeleton from '../../components/ui/Skeleton'

const PERIODS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

function formatBucketLabel(dateStr, period) {
  const date = new Date(dateStr)
  if (period === 'monthly') return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
  if (period === 'weekly') return `Week of ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function MechanicEarningsPage() {
  const [period, setPeriod] = useState('daily')
  const { data, isLoading } = useEarnings(period)

  const buckets = data?.buckets ?? []
  const maxTotal = Math.max(1, ...buckets.map((b) => Number(b.total)))

  return (
    <div className="flex flex-col gap-6 py-12">
      <div>
        <EyebrowLabel>Earnings</EyebrowLabel>
        <h2 className="mt-2">Daily, weekly, monthly</h2>
      </div>

      <div className="rounded-pill bg-cream dark:bg-ink flex w-fit p-1">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => setPeriod(p.value)}
            className={`rounded-pill px-4 py-2 text-sm font-medium transition ${
              period === p.value ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : 'text-slate'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          <Card elevated className="flex gap-8">
            <div>
              <p className="text-slate text-sm">All-time earnings</p>
              <p className="text-2xl font-medium">${Number(data.total_all_time).toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate text-sm">Jobs in range</p>
              <p className="text-2xl font-medium">{buckets.reduce((sum, b) => sum + b.jobs, 0)}</p>
            </div>
          </Card>

          <Card elevated>
            {buckets.length ? (
              <div className="flex flex-col gap-3">
                {buckets.map((bucket) => (
                  <div key={bucket.date} className="flex items-center gap-4">
                    <span className="text-slate w-28 shrink-0 text-sm">{formatBucketLabel(bucket.date, period)}</span>
                    <div className="bg-cream dark:bg-ink h-6 flex-1 overflow-hidden rounded-btn">
                      <div
                        className="bg-ink dark:bg-cream h-full rounded-btn"
                        style={{ width: `${(Number(bucket.total) / maxTotal) * 100}%` }}
                      />
                    </div>
                    <span className="w-24 shrink-0 text-right text-sm font-medium">${Number(bucket.total).toFixed(2)}</span>
                    <span className="text-slate w-16 shrink-0 text-right text-xs">{bucket.jobs} job(s)</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate">No completed, paid jobs in this period yet.</p>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
