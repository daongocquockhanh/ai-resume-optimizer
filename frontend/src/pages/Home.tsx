import { Link } from 'react-router-dom'
import { Upload, BarChart3, Zap, Target, CheckCircle, ArrowRight } from 'lucide-react'

const Home = () => {
  const features = [
    {
      icon: Upload,
      title: 'Easy Resume Upload',
      description: 'Upload your resume in PDF, DOCX, or TXT format. Our AI will analyze it instantly.',
    },
    {
      icon: BarChart3,
      title: 'Comprehensive Analysis',
      description: 'Get detailed feedback on grammar, tone, keywords, and overall structure.',
    },
    {
      icon: Zap,
      title: 'AI-Powered Optimization',
      description: 'Receive intelligent suggestions to improve your resume and make it stand out.',
    },
    {
      icon: Target,
      title: 'Job-Specific Matching',
      description: 'Tailor your resume to specific job descriptions for better ATS compatibility.',
    },
  ]

  const benefits = [
    'Improve your resume with AI-powered suggestions',
    'Optimize keywords for better ATS compatibility',
    'Fix grammar and tone issues automatically',
    'Match your resume to specific job requirements',
    'Export optimized versions in PDF or DOCX format',
    'Professional and modern resume presentation',
  ]

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          Optimize Your Resume with{' '}
          <span className="text-primary-600">AI Power</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Upload your resume and get instant AI-powered feedback. Improve grammar, 
          optimize keywords, and match your resume to job descriptions for better results.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/upload"
            className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
          >
            <Upload className="w-5 h-5" />
            <span>Start Optimizing</span>
          </Link>
          <Link
            to="/job-matching"
            className="btn-secondary text-lg px-8 py-3 flex items-center justify-center space-x-2"
          >
            <Target className="w-5 h-5" />
            <span>Job Matching</span>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section>
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Everything You Need to Perfect Your Resume
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div key={index} className="card text-center hover:shadow-lg transition-shadow duration-300">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Why Choose AI Resume Optimizer?
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {benefits.slice(0, 3).map((benefit, index) => (
              <div key={index} className="flex items-start space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">{benefit}</span>
              </div>
            ))}
          </div>
          <div className="space-y-4">
            {benefits.slice(3).map((benefit, index) => (
              <div key={index + 3} className="flex items-start space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center py-12 bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl text-white">
        <h2 className="text-3xl font-bold mb-4">
          Ready to Transform Your Resume?
        </h2>
        <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
          Join thousands of job seekers who have improved their resumes with AI-powered insights.
        </p>
        <Link
          to="/upload"
          className="bg-white text-primary-700 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg text-lg inline-flex items-center space-x-2 transition-colors duration-200"
        >
          <span>Get Started Now</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* How It Works */}
      <section>
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          How It Works
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload Your Resume</h3>
            <p className="text-gray-600">
              Simply drag and drop your resume file or click to browse. We support PDF, DOCX, and TXT formats.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Analysis</h3>
            <p className="text-gray-600">
              Our advanced AI analyzes your resume for grammar, tone, keywords, and provides detailed feedback.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Get Optimized Results</h3>
            <p className="text-gray-600">
              Download your improved resume with all the suggested changes applied, ready for job applications.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
