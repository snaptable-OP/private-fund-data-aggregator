'use client'

import { useState, useRef } from 'react'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { FileUpload } from '@/components/funds/file-upload'
import { SampleFactsheets } from '@/components/funds/sample-factsheets'
import { FundsDashboard } from '@/components/funds/funds-dashboard'
import { ProcessingStatus } from '@/components/funds/processing-status'
import type { FundData, ProcessingStatus as ProcessingStatusType } from '@/types/fund'

export default function Home() {
  const [funds, setFunds] = useState<FundData[]>([])
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatusType>({
    status: 'idle'
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleProcessFiles = async (files: File[]) => {
    console.log('📤 Starting file upload process...', files.length, 'file(s)')
    setProcessingStatus({ status: 'uploading', message: 'Uploading factsheets...', progress: 0 })
    
    try {
      const formData = new FormData()
      files.forEach((file) => {
        console.log('Adding file to form:', file.name, file.size, 'bytes')
        formData.append('files', file)
      })

      setProcessingStatus({ status: 'processing', message: 'Extracting fund data from PDFs...', progress: 50 })

      console.log('🌐 Sending request to /api/process-factsheets...')
      const response = await fetch('/api/process-factsheets', {
        method: 'POST',
        body: formData,
      })
      console.log('📥 Response received:', response.status, response.statusText)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to process factsheets' }))
        throw new Error(errorData.error || errorData.message || 'Failed to process factsheets')
      }

      const responseData = await response.json()
      console.log('📦 Full API Response:', JSON.stringify(responseData, null, 2))
      
      // Handle different response formats
      let data: FundData[] = []
      if (Array.isArray(responseData)) {
        data = responseData
        console.log('✅ Received array of', data.length, 'fund(s)')
      } else if (responseData.data && Array.isArray(responseData.data)) {
        data = responseData.data
        console.log('✅ Received data array of', data.length, 'fund(s)')
        if (responseData.warnings && responseData.warnings.length > 0) {
          console.warn('⚠️ Processing warnings:', responseData.warnings)
        }
      } else if (responseData.error) {
        console.error('❌ API returned error:', responseData.error)
        throw new Error(responseData.error)
      } else {
        console.error('❌ Unexpected response format:', responseData)
        throw new Error('Unexpected response format from server')
      }
      
      if (data.length === 0) {
        console.error('❌ No fund data in response')
        throw new Error('No fund data was returned from the server')
      }
      
      console.log('📊 Fund data to display:', data)
      
      // Merge with existing funds (update if same fund, add if new)
      setFunds(prevFunds => {
        const existingMap = new Map(prevFunds.map(f => [f.id, f]))
        data.forEach(newFund => {
          // Check if fund with same name exists, update if newer date
          const existing = Array.from(existingMap.values()).find(
            f => f.fundName === newFund.fundName
          )
          if (existing) {
            const existingDate = new Date(existing.factsheetDate)
            const newDate = new Date(newFund.factsheetDate)
            if (newDate > existingDate) {
              existingMap.delete(existing.id)
              existingMap.set(newFund.id, newFund)
            }
          } else {
            existingMap.set(newFund.id, newFund)
          }
        })
        return Array.from(existingMap.values())
      })

      setProcessingStatus({ status: 'completed', message: `Processed ${data.length} factsheet(s) successfully!`, progress: 100 })
    } catch (error: any) {
      setProcessingStatus({ 
        status: 'error', 
        message: error.message || 'An error occurred while processing factsheets' 
      })
    }
  }

  const handleSampleFactsheet = async (sampleId: string) => {
    const message = sampleId === 'all' 
      ? 'Processing all sample factsheets...' 
      : 'Processing sample factsheet...'
    setProcessingStatus({ status: 'processing', message, progress: 50 })
    
    try {
      const response = await fetch('/api/process-factsheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sampleFactsheet: sampleId }),
      })

      if (!response.ok) {
        throw new Error('Failed to process sample factsheet')
      }

      const data: FundData[] = await response.json()
      
      // Merge with existing funds (update if same fund, add if new)
      setFunds(prevFunds => {
        const existingMap = new Map(prevFunds.map(f => [f.id, f]))
        data.forEach(newFund => {
          // Check if fund with same name exists, update if newer date
          const existing = Array.from(existingMap.values()).find(
            f => f.fundName === newFund.fundName
          )
          if (existing) {
            const existingDate = new Date(existing.factsheetDate)
            const newDate = new Date(newFund.factsheetDate)
            if (newDate > existingDate) {
              existingMap.delete(existing.id)
              existingMap.set(newFund.id, newFund)
            }
          } else {
            existingMap.set(newFund.id, newFund)
          }
        })
        return Array.from(existingMap.values())
      })

      const successMessage = sampleId === 'all'
        ? `Processed ${data.length} sample factsheet(s) successfully!`
        : 'Sample factsheet processed successfully!'
      setProcessingStatus({ status: 'completed', message: successMessage, progress: 100 })
    } catch (error: any) {
      setProcessingStatus({ 
        status: 'error', 
        message: error.message || 'An error occurred while processing sample factsheet' 
      })
    }
  }

  const handleReset = () => {
    setFunds([])
    setProcessingStatus({ status: 'idle' })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <main className="min-h-screen bg-white dark:bg-gray-900 p-4 md:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Private Funds Data Aggregator
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Upload images of fund factsheets and compare performance metrics across funds
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Upload Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <FileUpload 
              onFilesSelected={handleProcessFiles}
              ref={fileInputRef}
              disabled={processingStatus.status === 'processing' || processingStatus.status === 'uploading'}
            />
          </div>
          <div className="lg:col-span-1">
            <SampleFactsheets 
              onSampleSelect={handleSampleFactsheet}
              disabled={processingStatus.status === 'processing' || processingStatus.status === 'uploading'}
            />
          </div>
        </div>

        {/* Processing Status */}
        <ProcessingStatus status={processingStatus} />

        {/* Dashboard */}
        <FundsDashboard funds={funds} />

        {/* Reset Button */}
        {funds.length > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Clear All Funds
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

