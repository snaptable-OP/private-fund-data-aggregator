'use client'

interface SampleFactsheetsProps {
  onSampleSelect: (sampleName: string) => void
  disabled?: boolean
}

const SAMPLE_FACTSHEETS = [
  { 
    id: 'sample1', 
    name: 'Alpha Growth Fund', 
    description: 'Private Equity - Q4 2024',
    assetClass: 'Private Equity'
  },
  { 
    id: 'sample2', 
    name: 'Tech Ventures Capital', 
    description: 'Venture Capital - Q4 2024',
    assetClass: 'Venture Capital'
  },
  { 
    id: 'sample3', 
    name: 'Prime Real Estate Fund', 
    description: 'Real Estate - Q4 2024',
    assetClass: 'Real Estate'
  },
]

export function SampleFactsheets({ onSampleSelect, disabled }: SampleFactsheetsProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-700 p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Sample Factsheets
      </h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Try the app with pre-loaded sample fund factsheets
      </p>

      <div className="space-y-3">
        <button
          onClick={() => onSampleSelect('all')}
          disabled={disabled}
          className="w-full p-4 text-center bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg border-2 border-blue-300 dark:border-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-blue-700 dark:text-blue-300"
        >
          Load All Samples
        </button>
        {SAMPLE_FACTSHEETS.map((sample) => (
          <button
            key={sample.id}
            onClick={() => onSampleSelect(sample.id)}
            disabled={disabled}
            className="w-full p-4 text-left bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="font-medium text-gray-900 dark:text-white">
              {sample.name}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {sample.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

