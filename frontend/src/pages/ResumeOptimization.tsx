import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { 
  Zap, 
  Download, 
  ArrowLeft, 
  CheckCircle, 
  TrendingUp,
  FileText,
  Copy
} from 'lucide-react'
import { ResumeAnalysis as ResumeAnalysisType, ResumeOptimization as ResumeOptimizationType } from '../services/api'
import { optimizeResume, exportResume } from '../services/api'
import toast from 'react-hot-toast'

const ResumeOptimization = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState<ResumeAnalysisType | null>(null)
  const [originalFile, setOriginalFile] = useState<File | null>(null)
  const [optimization, setOptimization] = useState<ResumeOptimizationType | null>(null)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [optimizationType, setOptimizationType] = useState('general')
  const [jobDescription, setJobDescription] = useState('')

  useEffect(() => {
    if (location.state?.analysis) {
      setAnalysis(location.state.analysis)
      setOriginalFile(location.state.originalFile)
      setJobDescription(location.state.jobDescription || '')
    } else {
      navigate('/upload')
    }
  }, [location.state, navigate])

  const handleOptimize = async () => {
    if (!analysis) return

    setIsOptimizing(true)
    
    try {
      const result = await optimizeResume(
        analysis.original_text,
        jobDescription || undefined,
        optimizationType
      )
      
      setOptimization(result)
      toast.success('Resume optimized successfully!')
    } catch (error) {
      console.error('Optimization error:', error)
      toast.error('Failed to optimize resume. Please try again.')
    } finally {
      setIsOptimizing(false)
    }
  }

  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!optimization) return

    try {
      const blob = await exportResume(optimization.optimized_text, format)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `optimized_resume.${format}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Resume exported as ${format.toUpperCase()} successfully!`)
    } catch (error) {
      console.error('Export error:', error)
      toast.error('Failed to export resume. Please try again.')
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Text copied to clipboard!')
  }

  if (!analysis) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Resume Optimization
        </h1>
        <p className="text-gray-600">
          Optimize your resume based on AI analysis and get an improved version ready for job applications.
        </p>
      </div>

      {/* Optimization Settings */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Optimization Settings</h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Optimization Type
            </label>
            <select
              value={optimizationType}
              onChange={(e) => setOptimizationType(e.target.value)}
              className="input-field"
            >
              <option value="general">General Optimization</option>
              <option value="grammar">Grammar & Spelling</option>
              <option value="keywords">Keyword Optimization</option>
              <option value="tone">Tone & Style</option>
              <option value="format">Format & Structure</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Description (Optional)
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste job description for targeted optimization..."
              className="input-field h-20 resize-none"
              rows={3}
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleOptimize}
            disabled={isOptimizing}
            className={`btn-primary text-lg px-8 py-3 flex items-center space-x-2 mx-auto ${
              isOptimizing ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isOptimizing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Optimizing...</span>
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                <span>Optimize Resume</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optimization Results */}
      {optimization && (
        <div className="space-y-6">
          {/* Improvement Summary */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Optimization Results</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {optimization.improvement_score}
                </div>
                <div className="text-sm text-green-700">Overall Improvement</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {optimization.grammar_improvement}
                </div>
                <div className="text-sm text-blue-700">Grammar Improvement</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {optimization.keyword_improvement}
                </div>
                <div className="text-sm text-purple-700">Keyword Improvement</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600 mb-1">
                  {optimization.tone_improvement}
                </div>
                <div className="text-sm text-orange-700">Tone Improvement</div>
              </div>
            </div>

            {/* Changes Made */}
            {optimization.changes_made.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Changes Made</h3>
                <div className="space-y-3">
                  {optimization.changes_made.map((change, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{change.type}</p>
                          <p className="text-sm text-gray-600 mt-1">{change.description}</p>
                          <p className="text-sm text-blue-600 mt-1">{change.impact}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Before/After Comparison */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Original Resume */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Original Resume</h3>
                <button
                  onClick={() => copyToClipboard(analysis.original_text)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg h-64 overflow-y-auto">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                  {analysis.original_text}
                </pre>
              </div>
            </div>

            {/* Optimized Resume */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Optimized Resume</h3>
                <button
                  onClick={() => copyToClipboard(optimization.optimized_text)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-green-50 p-4 rounded-lg h-64 overflow-y-auto">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                  {optimization.optimized_text}
                </pre>
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="card text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Your Optimized Resume</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => handleExport('pdf')}
                className="btn-primary flex items-center space-x-2"
              >
                <FileText className="w-5 h-5" />
                <span>Export as PDF</span>
              </button>
              <button
                onClick={() => handleExport('docx')}
                className="btn-secondary flex items-center space-x-2"
              >
                <FileText className="w-5 h-5" />
                <span>Export as DOCX</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="flex justify-center">
        <button
          onClick={() => navigate('/analysis', { 
            state: { 
              analysis: analysis,
              originalFile: originalFile 
            } 
          })}
          className="btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Analysis</span>
        </button>
      </div>
    </div>
  )
}

export default ResumeOptimization
