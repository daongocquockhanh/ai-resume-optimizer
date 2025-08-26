import { TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import { KeywordAnalysis } from '../services/api'

interface KeywordAnalysisCardProps {
  analysis: KeywordAnalysis
}

const KeywordAnalysisCard = ({ analysis }: KeywordAnalysisCardProps) => {
  return (
    <div className="space-y-6">
      {/* Found Keywords */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <span>Keywords Found</span>
        </h3>
        {analysis.found_keywords.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {analysis.found_keywords.map((keyword, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
              >
                {keyword}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No keywords detected in your resume.</p>
        )}
      </div>

      {/* Missing Keywords */}
      {analysis.missing_keywords.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span>Missing Keywords</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {analysis.missing_keywords.map((keyword, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium"
              >
                {keyword}
              </span>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Consider adding these keywords to improve your resume's ATS compatibility.
          </p>
        </div>
      )}

      {/* Keyword Density */}
      {Object.keys(analysis.keyword_density).length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <span>Keyword Frequency</span>
          </h3>
          <div className="space-y-2">
            {Object.entries(analysis.keyword_density)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 10)
              .map(([keyword, frequency]) => (
                <div key={keyword} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{keyword}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${Math.min(frequency * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {Math.round(frequency * 100)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <span>Keyword Suggestions</span>
          </h3>
          <div className="space-y-2">
            {analysis.suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm text-blue-800">{suggestion}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default KeywordAnalysisCard
