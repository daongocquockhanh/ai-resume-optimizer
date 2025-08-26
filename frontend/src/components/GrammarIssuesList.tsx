import { AlertTriangle, CheckCircle } from 'lucide-react'
import { GrammarIssue } from '../services/api'

interface GrammarIssuesListProps {
  issues: GrammarIssue[]
}

const GrammarIssuesList = ({ issues }: GrammarIssuesListProps) => {
  if (issues.length === 0) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <p className="text-gray-600">No grammar or spelling issues found!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {issues.map((issue, index) => (
        <div key={index} className="border border-gray-200 rounded-lg p-4 bg-red-50">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-red-800 uppercase tracking-wide">
                  {issue.issue_type}
                </span>
                {issue.line_number && (
                  <span className="text-xs text-gray-500">
                    Line {issue.line_number}
                  </span>
                )}
              </div>
              
              <div className="mb-3">
                <p className="text-sm text-gray-600 mb-1">Incorrect:</p>
                <p className="text-sm bg-red-100 p-2 rounded border-l-2 border-red-300">
                  "{issue.original_text}"
                </p>
              </div>
              
              <div className="mb-3">
                <p className="text-sm text-gray-600 mb-1">Corrected:</p>
                <p className="text-sm bg-green-100 p-2 rounded border-l-2 border-green-300">
                  "{issue.corrected_text}"
                </p>
              </div>
              
              <p className="text-sm text-gray-700">
                {issue.explanation}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default GrammarIssuesList
