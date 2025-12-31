'use client'

import { useState, useMemo } from 'react'
import type { FundData } from '@/types/fund'

interface FundsDashboardProps {
  funds: FundData[]
}

export function FundsDashboard({ funds }: FundsDashboardProps) {
  const [sortBy, setSortBy] = useState<keyof FundData['performance'] | 'name' | 'date'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  // Group funds by name and keep only the latest factsheet for each fund
  const latestFunds = useMemo(() => {
    const fundMap = new Map<string, FundData>()
    funds.forEach(fund => {
      const existing = fundMap.get(fund.fundName)
      if (!existing || new Date(fund.factsheetDate) > new Date(existing.factsheetDate)) {
        fundMap.set(fund.fundName, fund)
      }
    })
    return Array.from(fundMap.values())
  }, [funds])

  const filteredAndSortedFunds = useMemo(() => {
    let filtered = latestFunds

    // Sort
    filtered = [...filtered].sort((a, b) => {
      let aVal: any
      let bVal: any

      if (sortBy === 'name') {
        aVal = a.fundName.toLowerCase()
        bVal = b.fundName.toLowerCase()
      } else if (sortBy === 'date') {
        aVal = new Date(a.factsheetDate).getTime()
        bVal = new Date(b.factsheetDate).getTime()
      } else {
        aVal = a.performance[sortBy] ?? -Infinity
        bVal = b.performance[sortBy] ?? -Infinity
      }

      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0
      }
    })

    return filtered
  }, [latestFunds, sortBy, sortOrder])

  const formatPercentage = (value: number | null) => {
    if (value === null) return 'N/A'
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
  }

  const formatDate = (dateString: string) => {
    // Handle both ISO date strings and simple date strings
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  const getPerformanceColor = (value: number | null) => {
    if (value === null) return 'text-gray-500 dark:text-gray-400'
    if (value > 0) return 'text-green-600 dark:text-green-400'
    if (value < 0) return 'text-red-600 dark:text-red-400'
    return 'text-gray-700 dark:text-gray-300'
  }

  if (funds.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-700 p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          Upload fund factsheets to see the comparison dashboard
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-700 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Funds Comparison Dashboard
        </h2>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="name">Fund Name</option>
              <option value="date">Factsheet Date</option>
              <option value="oneMonth">1 Month Performance</option>
              <option value="threeMonth">3 Month Performance</option>
              <option value="sixMonth">6 Month Performance</option>
              <option value="oneYear">1 Year Performance</option>
              <option value="sinceInception">Since Inception</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Order
            </label>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
            </button>
          </div>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredAndSortedFunds.length} of {latestFunds.length} funds (latest factsheet data only)
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Fund Name</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Factsheet Date</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">1 Month</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">3 Month</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">6 Month</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">1 Year</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Since Inception</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredAndSortedFunds.map((fund) => (
              <tr key={fund.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                  {fund.fundName}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                  {formatDate(fund.factsheetDate)}
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${getPerformanceColor(fund.performance.oneMonth)}`}>
                  {formatPercentage(fund.performance.oneMonth)}
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${getPerformanceColor(fund.performance.threeMonth)}`}>
                  {formatPercentage(fund.performance.threeMonth)}
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${getPerformanceColor(fund.performance.sixMonth)}`}>
                  {formatPercentage(fund.performance.sixMonth)}
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${getPerformanceColor(fund.performance.oneYear)}`}>
                  {formatPercentage(fund.performance.oneYear)}
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${getPerformanceColor(fund.performance.sinceInception)}`}>
                  {formatPercentage(fund.performance.sinceInception)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Stats */}
      {filteredAndSortedFunds.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Summary Statistics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {(['oneMonth', 'threeMonth', 'sixMonth', 'oneYear', 'sinceInception'] as const).map((metric) => {
              const values = filteredAndSortedFunds
                .map(f => f.performance[metric])
                .filter((v): v is number => v !== null)
              
              if (values.length === 0) return null

              const avg = values.reduce((a, b) => a + b, 0) / values.length
              const max = Math.max(...values)
              const min = Math.min(...values)

              const metricLabels: Record<typeof metric, string> = {
                oneMonth: '1 Month',
                threeMonth: '3 Month',
                sixMonth: '6 Month',
                oneYear: '1 Year',
                sinceInception: 'Since Inception',
              }

              return (
                <div key={metric} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    {metricLabels[metric]}
                  </div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    Avg: {formatPercentage(avg)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Range: {formatPercentage(min)} to {formatPercentage(max)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
