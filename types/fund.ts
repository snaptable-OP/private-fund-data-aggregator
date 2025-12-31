// Parser API Output Schema
export interface ParserAPIResponse {
  fund_name: string
  date_of_factsheet: string
  '1_month_performance': number | null
  '3_month_performance': number | null
  '6_month_performance': number | null
  '1_year_performance': number | null
  since_inception_performance: number | null
}

export interface FundData {
  id: string
  fundName: string
  factsheetDate: string // date_of_factsheet from parser
  performance: {
    oneMonth: number | null // 1_month_performance
    threeMonth: number | null // 3_month_performance
    sixMonth: number | null // 6_month_performance
    oneYear: number | null // 1_year_performance
    sinceInception: number | null // since_inception_performance
  }
  sourceFile: string
  processedAt: string
}

export interface ProcessingStatus {
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
  message?: string
  progress?: number
}

