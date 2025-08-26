import { CheckCircle, TrendingUp, MessageCircle, Layout } from 'lucide-react'

interface ScoreCardProps {
  title: string
  score: number
  icon: 'check-circle' | 'trending-up' | 'message-circle' | 'layout'
  color: 'green' | 'blue' | 'purple' | 'orange'
}

const ScoreCard = ({ title, score, icon, color }: ScoreCardProps) => {
  const getIcon = () => {
    switch (icon) {
      case 'check-circle':
        return <CheckCircle className="w-6 h-6" />
      case 'trending-up':
        return <TrendingUp className="w-6 h-6" />
      case 'message-circle':
        return <MessageCircle className="w-6 h-6" />
      case 'layout':
        return <Layout className="w-6 h-6" />
      default:
        return <CheckCircle className="w-6 h-6" />
    }
  }

  const getColorClasses = () => {
    switch (color) {
      case 'green':
        return 'text-green-600 bg-green-100'
      case 'blue':
        return 'text-blue-600 bg-blue-100'
      case 'purple':
        return 'text-purple-600 bg-purple-100'
      case 'orange':
        return 'text-orange-600 bg-orange-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'score-excellent'
    if (score >= 80) return 'score-good'
    if (score >= 70) return 'score-average'
    return 'score-poor'
  }

  return (
    <div className="card text-center">
      <div className={`w-16 h-16 ${getColorClasses()} rounded-full flex items-center justify-center mx-auto mb-4`}>
        {getIcon()}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <div className="text-3xl font-bold text-gray-900 mb-2">{score}</div>
      <div className={`score-badge ${getScoreColor(score)}`}>
        {score >= 90 ? 'Excellent' : score >= 80 ? 'Good' : score >= 70 ? 'Average' : 'Needs Work'}
      </div>
    </div>
  )
}

export default ScoreCard
