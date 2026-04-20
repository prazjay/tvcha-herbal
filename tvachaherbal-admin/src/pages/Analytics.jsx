import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts'
import { api } from '../lib/api'
import { PRESETS, getRangeForPreset, orderInRange } from '../lib/analyticsDateUtils'

const CHART_COLORS = ['#2d5a4a', '#4a7c59', '#6b9d6e', '#8fbd8f', '#b8e4be', '#c9a227', '#9a7b2e']
const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n ?? 0)

function useOrdersForAnalytics() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-orders-analytics'],
    queryFn: async () => {
      const all = []
      let page = 1
      let hasMore = true
      while (hasMore) {
        const res = await api.get(`/admin/orders?page=${page}&limit=100`).then((r) => r.data || r)
        const orders = res?.orders ?? []
        all.push(...orders)
        const total = res?.pagination?.total ?? 0
        hasMore = all.length < total && orders.length === 100
        page++
        if (page > 10) break
      }
      return all
    },
  })
  return { orders: data ?? [], isLoading, isError }
}

function SkeletonChart({ height = 280 }) {
  return (
    <div
      className="animate-pulse rounded-xl bg-gray-100"
      style={{ height }}
    />
  )
}

function EmptyCharts({ message = 'No data in the selected date range.' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-50/50 py-16 text-center">
      <p className="text-gray-500 text-sm max-w-sm">{message}</p>
    </div>
  )
}

export default function Analytics() {
  const [preset, setPreset] = useState('last30')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')

  const { orders: allOrders, isLoading, isError } = useOrdersForAnalytics()

  const range = useMemo(() => {
    const from = customFrom ? new Date(customFrom) : null
    const to = customTo ? new Date(customTo) : null
    return getRangeForPreset(preset, from, to)
  }, [preset, customFrom, customTo])

  const orders = useMemo(
    () => allOrders.filter((o) => orderInRange(o, range.from, range.to)),
    [allOrders, range.from, range.to]
  )

  const kpis = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + (o.totalAmount ?? 0), 0)
    const totalOrders = orders.length
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0
    return {
      totalRevenue,
      totalOrders,
      aov,
      conversionRate: null,
    }
  }, [orders])

  const salesOverTime = useMemo(() => {
    const byDate = {}
    orders.forEach((o) => {
      const d = o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-CA') : null
      if (d) {
        byDate[d] = (byDate[d] ?? 0) + (o.totalAmount ?? 0)
      }
    })
    return Object.entries(byDate)
      .map(([date, value]) => ({ date, sales: value }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [orders])

  const ordersByProduct = useMemo(() => {
    const byProduct = {}
    orders.forEach((o) => {
      (o.products ?? []).forEach((item) => {
        const title = typeof item.product === 'object' ? item.product?.title ?? 'Unknown' : 'Unknown'
        const key = title.length > 20 ? title.slice(0, 20) + '…' : title
        byProduct[key] = (byProduct[key] ?? 0) + (item.quantity ?? 1)
      })
    })
    return Object.entries(byProduct)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [orders])

  const paymentMethods = useMemo(() => {
    const byMethod = {}
    orders.forEach((o) => {
      const m = o.paymentMethod || 'other'
      const label = { cod: 'COD', upi: 'UPI', card: 'Card', other: 'Other' }[m] || m
      byMethod[label] = (byMethod[label] ?? 0) + 1
    })
    return Object.entries(byMethod).map(([name, value]) => ({ name, value }))
  }, [orders])

  const hasData = orders.length > 0

  return (
    <>
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-2xl font-semibold text-gray-900">Analytics</h1>

        {/* Filters row */}
        <div className="admin-section-card">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Date range</h2>
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  preset === p.id
                    ? 'bg-[var(--admin-sage)] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {p.label}
              </button>
            ))}
            {preset === 'custom' && (
              <div className="flex flex-wrap items-center gap-3 ml-2">
                <label className="text-sm text-gray-600">
                  From
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="ml-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-sage)] focus:border-transparent"
                  />
                </label>
                <label className="text-sm text-gray-600">
                  To
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="ml-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-sage)] focus:border-transparent"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {isError && (
          <div className="admin-section-card border-red-200 bg-red-50/50">
            <p className="text-sm text-red-700">Failed to load orders. Check your connection and try again.</p>
          </div>
        )}

        {preset === 'custom' && !customFrom && !customTo && (
          <p className="text-sm text-gray-500">Select From and To dates to view analytics for a custom range.</p>
        )}

        {/* KPIs row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="admin-section-card animate-pulse h-24 rounded-xl" />
            ))
          ) : (
            <>
              <div className="admin-section-card">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Revenue</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">{formatCurrency(kpis.totalRevenue)}</p>
              </div>
              <div className="admin-section-card">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Orders</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">{kpis.totalOrders}</p>
              </div>
              <div className="admin-section-card">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">AOV</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">{formatCurrency(kpis.aov)}</p>
              </div>
              <div className="admin-section-card">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Conversion Rate</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">—</p>
                <p className="text-xs text-gray-400 mt-0.5">Requires visitor data</p>
              </div>
            </>
          )}
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Line chart: sales over time */}
          <div className="admin-section-card">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Sales over time</h2>
            {isLoading ? (
              <SkeletonChart />
            ) : !hasData || salesOverTime.length === 0 ? (
              <EmptyCharts />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={salesOverTime} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--admin-sage)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--admin-sage)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#6b7280" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#6b7280" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    formatter={(value) => [formatCurrency(value), 'Sales']}
                    labelFormatter={(label) => `Date: ${label}`}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                  />
                  <Area type="monotone" dataKey="sales" stroke="var(--admin-sage)" fill="url(#salesGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Bar chart: orders by product */}
          <div className="admin-section-card">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Orders by product (top 10)</h2>
            {isLoading ? (
              <SkeletonChart />
            ) : !hasData || ordersByProduct.length === 0 ? (
              <EmptyCharts />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={ordersByProduct} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="#6b7280" />
                  <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 10 }} stroke="#6b7280" />
                  <Tooltip
                    formatter={(value) => [value, 'Orders']}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                  />
                  <Bar dataKey="count" fill="var(--admin-sage)" radius={[0, 4, 4, 0]} name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Pie: payment methods */}
          <div className="admin-section-card lg:col-span-2">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Orders by payment method</h2>
            {isLoading ? (
              <SkeletonChart height={280} />
            ) : !hasData || paymentMethods.length === 0 ? (
              <EmptyCharts />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={paymentMethods}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {paymentMethods.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [value, name]}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
