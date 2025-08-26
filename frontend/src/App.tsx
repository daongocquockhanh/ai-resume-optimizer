import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import Header from './components/Header'
import LoadingSpinner from './components/LoadingSpinner'

// Lazy load components for better performance
const Home = lazy(() => import('./pages/Home'))
const ResumeUpload = lazy(() => import('./pages/ResumeUpload'))
const ResumeAnalysis = lazy(() => import('./pages/ResumeAnalysis'))
const ResumeOptimization = lazy(() => import('./pages/ResumeOptimization'))
const JobMatching = lazy(() => import('./pages/JobMatching'))

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/upload" element={<ResumeUpload />} />
            <Route path="/analysis" element={<ResumeAnalysis />} />
            <Route path="/optimization" element={<ResumeOptimization />} />
            <Route path="/job-matching" element={<JobMatching />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

export default App
