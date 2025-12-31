'use client'

import { forwardRef, useState, useRef } from 'react'

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  ({ onFilesSelected, disabled }, ref) => {
    const [dragActive, setDragActive] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const validateFile = async (file: File): Promise<boolean> => {
      if (!file.type.startsWith('image/')) {
        setError(`${file.name} is not an image file`)
        return false
      }
      return true
    }

    const handleFiles = async (files: FileList | null) => {
      if (!files || files.length === 0) return

      setError(null)
      const fileArray = Array.from(files)
      const validFiles: File[] = []

      for (const file of fileArray) {
        const isValid = await validateFile(file)
        if (isValid) {
          validFiles.push(file)
        }
      }

      if (validFiles.length > 0) {
        onFilesSelected(validFiles)
      }
    }

    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.type === 'dragenter' || e.type === 'dragover') {
        setDragActive(true)
      } else if (e.type === 'dragleave') {
        setDragActive(false)
      }
    }

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      handleFiles(e.dataTransfer.files)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files)
    }

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Upload Fund Factsheets
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Upload images of fund factsheets to extract and compare fund data
        </p>
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Note:</strong> Convert your 1-pager PDFs into images first using Adobe Reader
          </p>
        </div>

        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <input
            ref={(node) => {
              if (typeof ref === 'function') {
                ref(node)
              } else if (ref) {
                ref.current = node
              }
              fileInputRef.current = node
            }}
            type="file"
            accept="image/*"
            multiple
            onChange={handleChange}
            disabled={disabled}
            className="hidden"
          />
          <div className="space-y-2">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <button
                type="button"
                onClick={() => {
                  const inputRef = (typeof ref === 'object' && ref?.current) || fileInputRef.current
                  inputRef?.click()
                }}
                disabled={disabled}
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                Click to upload
              </button>
              {' '}or drag and drop
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Image files only (PNG, JPG, JPEG)
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 rounded text-sm">
            {error}
          </div>
        )}
      </div>
    )
  }
)

FileUpload.displayName = 'FileUpload'

