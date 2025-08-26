import { MessageCircle, TrendingUp, CheckCircle } from 'lucide-react'
import { ToneAnalysis } from '../services/api'

interface ToneAnalysisCardProps {
  analysis: ToneAnalysis
}

const ToneAnalysisCard = ({ analysis }: ToneAnalysisCardProps) => {
  const getToneScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600'
    if (score >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getToneScoreLabel = (score: number) => {
    if (score >= 0.8) return 'Excellent'
    if (score >= 0.6) return 'Good'
    return 'Needs Improvement'
  }

  return (
    <div className="space-y-6">
      {/* Current vs Recommended Tone */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Current Tone</h4>
          <p className="text-lg font-semibold text-gray-900 capitalize">
            {analysis.current_tone}
          </p>
        </div>
        <div className="p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Recommended Tone</h4>
          <p className="text-lg font-semibold text-blue-900 capitalize">
            {analysis.recommended_tone}
          </p>
        </div>
      </div>

      {/* Tone Score */}
      <div className="text-center p-6 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <MessageCircle className="w-6 h-6 text-blue-500" />
          <h4 className="text-lg font-medium text-gray-900">Tone Match Score</h4>
        </div>
        <div className={`text-4xl font-bold mb-2 ${getToneScoreColor(analysis.tone_score)}`}>
          {Math.round(analysis.tone_score * 100)}%
        </div>
        <div className={`score-badge ${getToneScoreColor(analysis.tone_score).replace('text-', 'bg-').replace('-600', '-100')} ${getToneScoreColor(analysis.tone_score)}`}>
          {getToneScoreLabel(analysis.tone_score)}
        </div>
      </div>

      {/* Tone Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <span>Tone Improvement Suggestions</span>
          </h4>
          <div className="space-y-3">
            {analysis.suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-blue-800">{suggestion}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tone Guidelines */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h4 className="text-sm font-medium text-yellow-800 mb-2">Tone Guidelines</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Use action verbs to convey confidence and achievement</li>
          <li>• Maintain professional language appropriate for your industry</li>
          <li>• Avoid overly casual or informal expressions</li>
          <li>• Be specific about your accomplishments and impact</li>
          <li>• Use consistent tense throughout your resume</li>
        </ul>
      </div>
    </div>
  )
}

export default ToneAnalysisCard
