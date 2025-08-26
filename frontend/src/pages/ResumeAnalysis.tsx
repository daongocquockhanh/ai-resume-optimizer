import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { 
  BarChart3, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  Download,
  ArrowRight,
  Star
} from 'lucide-react'
import { ResumeAnalysis as ResumeAnalysisType, Suggestion } from '../services/api'
import ScoreCard from '../components/ScoreCard'
import SuggestionCard from '../components/SuggestionCard'
import GrammarIssuesList from '../components/GrammarIssuesList'
import KeywordAnalysisCard from '../components/KeywordAnalysisCard'
import ToneAnalysisCard from '../components/ToneAnalysisCard'

const ResumeAnalysis = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState<ResumeAnalysisType | null>(null)
  const [originalFile, setOriginalFile] = useState<File | null>(null)

  useEffect(() => {
    if (location.state?.analysis) {
      setAnalysis(location.state.analysis)
      setOriginalFile(location.state.originalFile)
    } else {
      // Redirect to upload if no analysis data
      navigate('/upload')
    }
  }, [location.state, navigate])

  if (!analysis) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'score-excellent'
    if (score >= 80) return 'score-good'
    if (score >= 70) return 'score-average'
    return 'score-poor'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Good'
    if (score >= 70) return 'Average'
    return 'Needs Improvement'
  }

  const highPrioritySuggestions = analysis.suggestions.filter(s => s.priority === 'high')
  const mediumPrioritySuggestions = analysis.suggestions.filter(s => s.priority === 'medium')
  const lowPrioritySuggestions = analysis.suggestions.filter(s => s.priority === 'low')

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Resume Analysis Results
        </h1>
        <p className="text-gray-600">
          Your resume has been analyzed using advanced AI. Here's what we found:
        </p>
      </div>

      {/* Overall Score */}
      <div className="card text-center">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <BarChart3 className="w-8 h-8 text-primary-600" />
          <h2 className="text-2xl font-bold text-gray-900">Overall Score</h2>
        </div>
        <div className="text-6xl font-bold text-primary-600 mb-2">
          {analysis.overall_score}
        </div>
        <div className={`score-badge ${getScoreColor(analysis.overall_score)} text-lg px-4 py-2`}>
          {getScoreLabel(analysis.overall_score)}
        </div>
        {analysis.job_match_score && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg inline-block">
            <div className="flex items-center space-x-2 text-blue-800">
              <Star className="w-5 h-5" />
              <span className="font-medium">
                Job Match Score: {Math.round(analysis.job_match_score * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Score Breakdown */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ScoreCard
          title="Grammar"
          score={analysis.grammar_score}
          icon="check-circle"
          color="green"
        />
        <ScoreCard
          title="Keywords"
          score={analysis.keyword_score}
          icon="trending-up"
          color="blue"
        />
        <ScoreCard
          title="Tone"
          score={analysis.tone_score}
          icon="message-circle"
          color="purple"
        />
        <ScoreCard
          title="Format"
          score={analysis.format_score}
          icon="layout"
          color="orange"
        />
      </div>

      {/* Priority Suggestions */}
      {highPrioritySuggestions.length > 0 && (
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <AlertCircle className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-semibold text-gray-900">High Priority Improvements</h2>
          </div>
          <div className="space-y-4">
            {highPrioritySuggestions.map((suggestion, index) => (
              <SuggestionCard key={index} suggestion={suggestion} priority="high" />
            ))}
          </div>
        </div>
      )}

      {/* Medium Priority Suggestions */}
      {mediumPrioritySuggestions.length > 0 && (
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <AlertCircle className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-semibold text-gray-900">Medium Priority Improvements</h2>
          </div>
          <div className="space-y-4">
            {mediumPrioritySuggestions.map((suggestion, index) => (
              <SuggestionCard key={index} suggestion={suggestion} priority="medium" />
            ))}
          </div>
        </div>
      )}

      {/* Low Priority Suggestions */}
      {lowPrioritySuggestions.length > 0 && (
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <CheckCircle className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-gray-900">Low Priority Improvements</h2>
          </div>
          <div className="space-y-4">
            {lowPrioritySuggestions.map((suggestion, index) => (
              <SuggestionCard key={index} suggestion={suggestion} priority="low" />
            ))}
          </div>
        </div>
      )}

      {/* Grammar Issues */}
      {analysis.grammar_issues.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Grammar & Spelling Issues</h2>
          <GrammarIssuesList issues={analysis.grammar_issues} />
        </div>
      )}

      {/* Keyword Analysis */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Keyword Analysis</h2>
        <KeywordAnalysisCard analysis={analysis.keyword_analysis} />
      </div>

      {/* Tone Analysis */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Tone & Style Analysis</h2>
        <ToneAnalysisCard analysis={analysis.tone_analysis} />
      </div>

      {/* Job-Specific Suggestions */}
      {analysis.job_specific_suggestions.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Job-Specific Suggestions</h2>
          <div className="space-y-3">
            {analysis.job_specific_suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span className="text-blue-800">{suggestion}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => navigate('/optimization', { 
            state: { 
              analysis: analysis,
              originalFile: originalFile 
            } 
          })}
          className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
        >
          <TrendingUp className="w-5 h-5" />
          <span>Optimize Resume</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        
        {originalFile && (
          <button
            onClick={() => {
              const blob = new Blob([analysis.original_text], { type: 'text/plain' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `resume_analysis_${originalFile.name}.txt`
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="btn-secondary text-lg px-8 py-3 flex items-center justify-center space-x-2"
          >
            <Download className="w-5 h-5" />
            <span>Download Analysis</span>
          </button>
        )}
      </div>

      {/* Analysis Info */}
      <div className="text-center text-sm text-gray-500">
        <p>Analysis completed on {new Date(analysis.analysis_timestamp).toLocaleString()}</p>
      </div>
    </div>
  )
}

export default ResumeAnalysis
