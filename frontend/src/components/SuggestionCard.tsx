import { AlertCircle, CheckCircle, Info } from 'lucide-react'
import { Suggestion } from '../services/api'

interface SuggestionCardProps {
  suggestion: Suggestion
  priority: 'high' | 'medium' | 'low'
}

const SuggestionCard = ({ suggestion, priority }: SuggestionCardProps) => {
  const getPriorityIcon = () => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'medium':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      case 'low':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      default:
        return <Info className="w-5 h-5 text-blue-500" />
    }
  }

  const getPriorityColor = () => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50'
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50'
      case 'low':
        return 'border-l-green-500 bg-green-50'
      default:
        return 'border-l-blue-500 bg-blue-50'
    }
  }

  const getPriorityLabel = () => {
    switch (priority) {
      case 'high':
        return 'High Priority'
      case 'medium':
        return 'Medium Priority'
      case 'low':
        return 'Low Priority'
      default:
        return 'Info'
    }
  }

  return (
    <div className={`border-l-4 p-4 rounded-r-lg ${getPriorityColor()}`}>
      <div className="flex items-start space-x-3">
        {getPriorityIcon()}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 uppercase tracking-wide">
              {getPriorityLabel()}
            </span>
            <span className="text-xs text-gray-500">
              {Math.round(suggestion.confidence * 100)}% confidence
            </span>
          </div>
          
          <h4 className="font-medium text-gray-900 mb-2">
            {suggestion.category.charAt(0).toUpperCase() + suggestion.category.slice(1)} Improvement
          </h4>
          
          {suggestion.original_text && (
            <div className="mb-3">
              <p className="text-sm text-gray-600 mb-1">Original:</p>
              <p className="text-sm bg-gray-100 p-2 rounded border-l-2 border-gray-300">
                "{suggestion.original_text}"
              </p>
            </div>
          )}
          
          {suggestion.suggested_text && (
            <div className="mb-3">
              <p className="text-sm text-gray-600 mb-1">Suggested:</p>
              <p className="text-sm bg-green-100 p-2 rounded border-l-2 border-green-300">
                "{suggestion.suggested_text}"
              </p>
            </div>
          )}
          
          <p className="text-sm text-gray-700">
            {suggestion.explanation}
          </p>
        </div>
      </div>
    </div>
  )
}

export default SuggestionCard
