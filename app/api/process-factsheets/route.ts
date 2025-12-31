import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { FundData } from '@/types/fund'

// Sample factsheet data - updated to match parser API schema
const SAMPLE_FACTSHEETS: Record<string, FundData> = {
  sample1: {
    id: 'sample-alpha-growth',
    fundName: 'Alpha Growth Fund',
    factsheetDate: '2024-12-15', // date_of_factsheet format
    performance: {
      oneMonth: 2.1,
      threeMonth: 5.8,
      sixMonth: 12.3,
      oneYear: 18.5,
      sinceInception: 16.4,
    },
    sourceFile: 'Alpha_Growth_Fund_Q4_2024.pdf',
    processedAt: new Date().toISOString(),
  },
  sample2: {
    id: 'sample-tech-ventures',
    fundName: 'Tech Ventures Capital',
    factsheetDate: '2024-12-20',
    performance: {
      oneMonth: 3.2,
      threeMonth: 8.5,
      sixMonth: 18.2,
      oneYear: 24.7,
      sinceInception: 19.2,
    },
    sourceFile: 'Tech_Ventures_Capital_Q4_2024.pdf',
    processedAt: new Date().toISOString(),
  },
  sample3: {
    id: 'sample-prime-real-estate',
    fundName: 'Prime Real Estate Fund',
    factsheetDate: '2024-12-10',
    performance: {
      oneMonth: 1.2,
      threeMonth: 3.5,
      sixMonth: 7.8,
      oneYear: 12.3,
      sinceInception: 10.8,
    },
    sourceFile: 'Prime_Real_Estate_Fund_Q4_2024.pdf',
    processedAt: new Date().toISOString(),
  },
}

/**
 * Upload image to Supabase Storage and get public URL
 */
async function uploadImageToSupabase(file: File, supabase: any): Promise<string> {
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = `factsheets/${fileName}`

  console.log(`Attempting to upload ${file.name} (${file.size} bytes, type: ${file.type})`)
  console.log(`Supabase URL: ${process.env.NEXT_PUBLIC_SUPABASE_URL}`)
  console.log(`Bucket: factsheet-images, Path: ${filePath}`)

  // Convert File to ArrayBuffer
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from('factsheet-images')
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error('Supabase upload error:', error)
    throw new Error(`Failed to upload image: ${error.message} (Code: ${error.statusCode || 'unknown'})`)
  }

  console.log('Upload successful, data:', data)

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('factsheet-images')
    .getPublicUrl(filePath)

  console.log('Public URL data:', urlData)

  if (!urlData?.publicUrl) {
    throw new Error('Failed to get public URL for uploaded image')
  }

  return urlData.publicUrl
}

/**
 * Call data parser API with image URL
 */
async function parseImageWithAPI(imageUrl: string): Promise<any> {
  const parserApiUrl = process.env.DATA_PARSER_API_URL
  const parserApiKey = process.env.DATA_PARSER_API_KEY

  if (!parserApiUrl) {
    throw new Error('DATA_PARSER_API_URL environment variable is not set')
  }

  if (!parserApiKey) {
    throw new Error('DATA_PARSER_API_KEY environment variable is not set')
  }

  const response = await fetch(parserApiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${parserApiKey}`,
    },
    body: JSON.stringify({
      image: imageUrl,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('❌ Parser API error response:', response.status, errorText)
    throw new Error(`Parser API error: ${response.status} - ${errorText}`)
  }

  const responseData = await response.json()
  console.log('✅ Parser API response received:', JSON.stringify(responseData, null, 2))
  return responseData
}

/**
 * Map parser API response to FundData schema
 * Maps from the official parser API schema format to our FundData interface
 * 
 * Expected parser API schema:
 * - fund_name (string)
 * - date_of_factsheet (string)
 * - 1_month_performance (number)
 * - 3_month_performance (number)
 * - 6_month_performance (number)
 * - 1_year_performance (number)
 * - since_inception_performance (number)
 */
function mapParserResponseToFundData(
  parserResponse: any,
  sourceFile: string,
  imageUrl: string
): FundData {
  console.log('Mapping parser response:', JSON.stringify(parserResponse, null, 2))
  
  // Check if parser response has the expected structure
  if (!parserResponse || typeof parserResponse !== 'object') {
    throw new Error('Parser API returned invalid response format')
  }

  // Handle different possible response structures
  // The API might return data directly, or wrapped in a 'data' field, or in a 'result' field
  let data = parserResponse
  if (parserResponse.data && typeof parserResponse.data === 'object') {
    data = parserResponse.data
  } else if (parserResponse.result && typeof parserResponse.result === 'object') {
    data = parserResponse.result
  } else if (Array.isArray(parserResponse) && parserResponse.length > 0) {
    data = parserResponse[0] // Take first item if array
  }

  // Extract fund name - primary: fund_name (official schema)
  const fundName = 
    data.fund_name || 
    data.fundName || 
    data.name || 
    data.fund || 
    'Unknown Fund'

  // Extract date - primary: date_of_factsheet (official schema)
  const factsheetDate = 
    data.date_of_factsheet || 
    data.factsheetDate || 
    data.date || 
    data.as_of_date ||
    new Date().toISOString()

  // Helper function to extract performance metrics
  // Primary field names match the official schema exactly
  const getPerformance = (primaryField: string, fallbackFields: string[] = []) => {
    // Try primary field first (official schema)
    let value = data[primaryField]
    
    // If not found, try fallback fields
    if ((value === null || value === undefined || value === '') && fallbackFields.length > 0) {
      for (const field of fallbackFields) {
        value = data[field]
        if (value !== null && value !== undefined && value !== '') {
          break
        }
      }
    }
    
    // Convert to number if it's a string
    if (value !== null && value !== undefined && value !== '') {
      const num = typeof value === 'string' ? parseFloat(value) : value
      if (!isNaN(num)) return num
    }
    
    return null
  }

  const fundData: FundData = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    fundName,
    factsheetDate,
    performance: {
      // Using exact schema field names as primary lookup
      oneMonth: getPerformance('1_month_performance', ['1_month', 'one_month_performance', 'oneMonth', '1m']),
      threeMonth: getPerformance('3_month_performance', ['3_month', 'three_month_performance', 'threeMonth', '3m']),
      sixMonth: getPerformance('6_month_performance', ['6_month', 'six_month_performance', 'sixMonth', '6m']),
      oneYear: getPerformance('1_year_performance', ['1_year', 'one_year_performance', 'oneYear', '1y', 'ytd']),
      sinceInception: getPerformance('since_inception_performance', ['since_inception', 'sinceInception', 'inception']),
    },
    sourceFile,
    processedAt: new Date().toISOString(),
  }

  console.log('Mapped fund data:', JSON.stringify(fundData, null, 2))
  return fundData
}

/**
 * Store fund data in Supabase database
 */
async function storeFundData(fundData: FundData, imageUrl: string, supabase: any): Promise<void> {
  const { error } = await supabase
    .from('funds')
    .insert({
      id: fundData.id,
      fund_name: fundData.fundName,
      date_of_factsheet: fundData.factsheetDate,
      performance_1_month: fundData.performance.oneMonth,
      performance_3_month: fundData.performance.threeMonth,
      performance_6_month: fundData.performance.sixMonth,
      performance_1_year: fundData.performance.oneYear,
      performance_since_inception: fundData.performance.sinceInception,
      source_file: fundData.sourceFile,
      image_url: imageUrl,
      processed_at: fundData.processedAt,
    })

  if (error) {
    console.error('Error storing fund data:', error)
    // Don't throw - we still want to return the data even if storage fails
  }
}

/**
 * Process image: upload to Supabase, parse with API, store in database
 */
async function processImage(file: File, supabase: any): Promise<FundData> {
  try {
    // Step 1: Upload image to Supabase Storage
    console.log(`Uploading ${file.name} to Supabase Storage...`)
    const imageUrl = await uploadImageToSupabase(file, supabase)
    console.log(`Image uploaded, URL: ${imageUrl}`)

    // Step 2: Call parser API with image URL
    console.log(`🌐 Calling parser API with image URL: ${imageUrl}`)
    console.log(`📡 Parser API URL: ${process.env.DATA_PARSER_API_URL}`)
    let parserResponse
    try {
      parserResponse = await parseImageWithAPI(imageUrl)
      console.log('✅ Parser API response:', JSON.stringify(parserResponse, null, 2))
      
      // Check if response is empty or invalid
      if (!parserResponse || (typeof parserResponse === 'object' && Object.keys(parserResponse).length === 0)) {
        throw new Error('Parser API returned empty response')
      }
    } catch (error: any) {
      console.error('❌ Parser API call failed:', error.message)
      console.error('Error details:', error)
      // Re-throw so we know the parsing failed
      throw new Error(`Parser API failed: ${error.message}. Please check the parser API response format.`)
    }

    // Step 3: Map parser response to FundData schema
    const fundData = mapParserResponseToFundData(parserResponse, file.name, imageUrl)
    console.log('Mapped fund data:', JSON.stringify(fundData, null, 2))

    // Step 4: Store in database
    await storeFundData(fundData, imageUrl, supabase)
    console.log(`Fund data stored in database for ${file.name}`)

    return fundData
  } catch (error: any) {
    console.error(`Error in processImage for ${file.name}:`, error)
    throw error
  }
}

export async function POST(request: NextRequest) {
  console.log('🚀 API Route called: /api/process-factsheets')
  console.log('Request headers:', Object.fromEntries(request.headers.entries()))
  
  try {
    const contentType = request.headers.get('content-type')
    console.log('Content-Type:', contentType)
    
    // Handle sample factsheet requests (JSON)
    if (contentType?.includes('application/json')) {
      const body = await request.json()
      
      if (body.sampleFactsheet) {
        const sampleId = body.sampleFactsheet
        
        // Return all samples if requesting all
        if (sampleId === 'all') {
          return NextResponse.json(Object.values(SAMPLE_FACTSHEETS))
        }
        
        const sampleData = SAMPLE_FACTSHEETS[sampleId]
        
        if (!sampleData) {
          return NextResponse.json({ error: 'Invalid sample factsheet ID' }, { status: 400 })
        }
        
        return NextResponse.json([sampleData])
      }
    }

    // Handle file uploads (FormData)
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json(
        { error: 'Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment variables.' },
        { status: 500 }
      )
    }

    // Initialize Supabase client
    const supabase = await createClient()

    // Process all files
    const fundData: FundData[] = []
    const errors: string[] = []
    
    console.log(`Processing ${files.length} file(s)...`)
    
    for (const file of files) {
      try {
        console.log(`Starting to process file: ${file.name} (${file.size} bytes)`)
        const data = await processImage(file, supabase)
        console.log(`Successfully processed ${file.name}, fund data:`, data)
        fundData.push(data)
      } catch (error: any) {
        console.error(`❌ Error processing file ${file.name}:`, error)
        console.error('Error stack:', error?.stack)
        const errorMessage = error?.message || error?.toString() || 'Unknown error'
        errors.push(`${file.name}: ${errorMessage}`)
        // Continue processing other files even if one fails
      }
    }
    
    console.log(`Processing complete. Success: ${fundData.length}, Errors: ${errors.length}`)

    // Return data even if some files failed, but include errors in response
    if (fundData.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to process any files',
          details: errors 
        },
        { status: 500 }
      )
    }

    // Include warnings if some files failed
    if (errors.length > 0) {
      return NextResponse.json({
        data: fundData,
        warnings: errors,
      })
    }

    if (fundData.length === 0) {
      console.error('❌ No fund data to return')
      return NextResponse.json(
        { error: 'Failed to process any files' },
        { status: 500 }
      )
    }

    console.log('✅ Returning', fundData.length, 'fund(s) to frontend')
    return NextResponse.json(fundData)
  } catch (error: any) {
    console.error('Error processing factsheets:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to process factsheets' },
      { status: 500 }
    )
  }
}

