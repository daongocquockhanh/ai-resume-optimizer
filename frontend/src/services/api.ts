import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api', // This will be proxied to the backend
  timeout: 60000, // 60 seconds timeout for AI processing
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.detail || error.response.data?.message || 'Request failed'
      throw new Error(message)
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('No response from server. Please check your connection.')
    } else {
      // Something else happened
      throw new Error('Request failed. Please try again.')
    }
  }
)

// Types for API responses
export interface ResumeAnalysis {
  resume_id?: string
  original_text: string
  analysis_timestamp: string
  overall_score: number
  grammar_score: number
  keyword_score: number
  tone_score: number
  format_score: number
  suggestions: Suggestion[]
  grammar_issues: GrammarIssue[]
  keyword_analysis: KeywordAnalysis
  tone_analysis: ToneAnalysis
  job_match_score?: number
  job_specific_suggestions: string[]
}

export interface Suggestion {
  category: string
  original_text: string
  suggested_text: string
  explanation: string
  priority: string
  confidence: number
}

export interface GrammarIssue {
  issue_type: string
  original_text: string
  corrected_text: string
  line_number?: number
  explanation: string
}

export interface KeywordAnalysis {
  found_keywords: string[]
  missing_keywords: string[]
  keyword_density: Record<string, number>
  suggestions: string[]
}

export interface ToneAnalysis {
  current_tone: string
  recommended_tone: string
  tone_score: number
  suggestions: string[]
}

export interface ResumeOptimization {
  original_analysis: ResumeAnalysis
  optimized_text: string
  optimization_type: string
  changes_made: Change[]
  optimization_timestamp: string
  improvement_score: number
  grammar_improvement: number
  keyword_improvement: number
  tone_improvement: number
}

export interface Change {
  type: string
  description: string
  impact: string
}

export interface JobMatchResult {
  resume_id?: string
  job_description: string
  match_score: number
  skill_match_score: number
  experience_match_score: number
  keyword_match_score: number
  skill_gaps: string[]
  experience_gaps: string[]
  keyword_recommendations: string[]
  overall_recommendations: string[]
  match_timestamp: string
}

export interface UploadResponse {
  success: boolean
  resume_id?: string
  message: string
  analysis?: ResumeAnalysis
  error?: string
}

// API functions
export const uploadResume = async (formData: FormData): Promise<UploadResponse> => {
  try {
    const response = await api.post('/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response
  } catch (error) {
    throw error
  }
}

export const optimizeResume = async (
  resumeText: string,
  jobDescription?: string,
  optimizationType: string = 'general'
): Promise<ResumeOptimization> => {
  try {
    const formData = new FormData()
    formData.append('resume_text', resumeText)
    if (jobDescription) {
      formData.append('job_description', jobDescription)
    }
    formData.append('optimization_type', optimizationType)

    const response = await api.post('/optimize-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response
  } catch (error) {
    throw error
  }
}

export const matchJob = async (
  resumeText: string,
  jobDescription: string
): Promise<JobMatchResult> => {
  try {
    const formData = new FormData()
    formData.append('resume_text', resumeText)
    formData.append('job_description', jobDescription)

    const response = await api.post('/match-job', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response
  } catch (error) {
    throw error
  }
}

export const exportResume = async (
  resumeText: string,
  format: 'pdf' | 'docx'
): Promise<Blob> => {
  try {
    const formData = new FormData()
    formData.append('resume_text', resumeText)
    formData.append('format', format)

    const response = await api.post('/export-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob',
    })
    return response
  } catch (error) {
    throw error
  }
}

export const getSupportedFormats = async () => {
  try {
    const response = await api.get('/supported-formats')
    return response
  } catch (error) {
    throw error
  }
}

export const healthCheck = async () => {
  try {
    const response = await api.get('/health')
    return response
  } catch (error) {
    throw error
  }
}

export default api
