import { useState } from 'react'
import { Target, TrendingUp, AlertCircle, CheckCircle, BarChart3 } from 'lucide-react'
import { matchJob } from '../services/api'
import { JobMatchResult } from '../services/api'
import toast from 'react-hot-toast'

const JobMatching = () => {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [isMatching, setIsMatching] = useState(false)
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null)

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!resumeText.trim() || !jobDescription.trim()) {
      toast.error('Please provide both resume text and job description')
      return
    }

    setIsMatching(true)
    
    try {
      const result = await matchJob(resumeText.trim(), jobDescription.trim())
      setMatchResult(result)
      toast.success('Job matching completed successfully!')
    } catch (error) {
      console.error('Job matching error:', error)
      toast.error('Failed to match job. Please try again.')
    } finally {
      setIsMatching(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600'
    if (score >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 0.8) return 'Excellent Match'
    if (score >= 0.6) return 'Good Match'
    if (score >= 0.4) return 'Fair Match'
    return 'Poor Match'
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Job Description Matching
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Match your resume to a specific job description and get targeted suggestions 
          to improve your application's success rate.
        </p>
      </div>

      {/* Input Form */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Resume & Job Description</h2>
        
        <form onSubmit={handleMatch} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Resume Text
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume text here..."
              className="input-field h-32 resize-none"
              rows={8}
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              You can copy text from your resume or paste the content directly.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              className="input-field h-32 resize-none"
              rows={8}
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Include the full job description for the most accurate matching results.
            </p>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isMatching || !resumeText.trim() || !jobDescription.trim()}
              className={`btn-primary text-lg px-8 py-3 flex items-center space-x-2 ${
                isMatching || !resumeText.trim() || !jobDescription.trim()
                  ? 'opacity-50 cursor-not-allowed'
                  : ''
              }`}
            >
              {isMatching ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Analyzing Match...</span>
                </>
              ) : (
                <>
                  <Target className="w-5 h-5" />
                  <span>Analyze Job Match</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Match Results */}
      {matchResult && (
        <div className="space-y-6">
          {/* Overall Match Score */}
          <div className="card text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Target className="w-8 h-8 text-primary-600" />
              <h2 className="text-2xl font-bold text-gray-900">Overall Match Score</h2>
            </div>
            <div className={`text-6xl font-bold mb-2 ${getScoreColor(matchResult.match_score)}`}>
              {Math.round(matchResult.match_score * 100)}%
            </div>
            <div className={`score-badge ${getScoreColor(matchResult.match_score).replace('text-', 'bg-').replace('-600', '-100')} ${getScoreColor(matchResult.match_score)} text-lg px-4 py-2`}>
              {getScoreLabel(matchResult.match_score)}
            </div>
          </div>

          {/* Detailed Match Scores */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Skills Match</h3>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {Math.round(matchResult.skill_match_score * 100)}%
              </div>
              <div className={`score-badge ${getScoreColor(matchResult.skill_match_score)}`}>
                {getScoreLabel(matchResult.skill_match_score)}
              </div>
            </div>

            <div className="card text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Experience Match</h3>
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {Math.round(matchResult.experience_match_score * 100)}%
              </div>
              <div className={`score-badge ${getScoreColor(matchResult.experience_match_score)}`}>
                {getScoreLabel(matchResult.experience_match_score)}
              </div>
            </div>

            <div className="card text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Keywords Match</h3>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {Math.round(matchResult.keyword_match_score * 100)}%
              </div>
              <div className={`score-badge ${getScoreColor(matchResult.keyword_match_score)}`}>
                {getScoreLabel(matchResult.keyword_match_score)}
              </div>
            </div>
          </div>

          {/* Skill Gaps */}
          {matchResult.skill_gaps.length > 0 && (
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <AlertCircle className="w-6 h-6 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900">Missing Skills</h3>
              </div>
              <div className="space-y-2">
                {matchResult.skill_gaps.map((skill, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-red-800">{skill}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-3">
                Consider highlighting these skills in your resume or gaining experience in these areas.
              </p>
            </div>
          )}

          {/* Experience Gaps */}
          {matchResult.experience_gaps.length > 0 && (
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <AlertCircle className="w-6 h-6 text-yellow-500" />
                <h3 className="text-lg font-semibold text-gray-900">Experience Areas to Emphasize</h3>
              </div>
              <div className="space-y-2">
                {matchResult.experience_gaps.map((experience, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-yellow-800">{experience}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Keyword Recommendations */}
          {matchResult.keyword_recommendations.length > 0 && (
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="w-6 h-6 text-blue-500" />
                <h3 className="text-lg font-semibold text-gray-900">Recommended Keywords</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchResult.keyword_recommendations.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-3">
                Include these keywords naturally in your resume to improve ATS compatibility.
              </p>
            </div>
          )}

          {/* Overall Recommendations */}
          {matchResult.overall_recommendations.length > 0 && (
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-lg font-semibold text-gray-900">Overall Recommendations</h3>
              </div>
              <div className="space-y-3">
                {matchResult.overall_recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-green-800">{recommendation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Match Info */}
          <div className="text-center text-sm text-gray-500">
            <p>Analysis completed on {new Date(matchResult.match_timestamp).toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Tips Section */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Tips for Better Job Matching</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">Resume Optimization</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Use keywords from the job description</li>
              <li>• Highlight relevant experience and skills</li>
              <li>• Quantify your achievements with numbers</li>
              <li>• Use action verbs to describe your experience</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">Application Strategy</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Tailor your resume for each application</li>
              <li>• Research the company and role thoroughly</li>
              <li>• Address specific requirements mentioned</li>
              <li>• Follow up after submitting applications</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JobMatching
