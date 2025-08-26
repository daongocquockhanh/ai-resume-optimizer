import logging
from typing import Optional, List, Dict, Any
from services.ai_service import AIService
from models.resume import (
    ResumeAnalysis, ResumeOptimization, JobMatchResult, 
    Suggestion, GrammarIssue, KeywordAnalysis, ToneAnalysis
)

logger = logging.getLogger(__name__)

class ResumeAnalyzer:
    """Main service for coordinating resume analysis and optimization"""
    
    def __init__(self, ai_service: AIService):
        """
        Initialize the resume analyzer
        
        Args:
            ai_service: AI service instance for text analysis
        """
        self.ai_service = ai_service
    
    async def analyze_resume(
        self, 
        resume_text: str, 
        job_description: Optional[str] = None
    ) -> ResumeAnalysis:
        """
        Analyze a resume and provide comprehensive feedback
        
        Args:
            resume_text: The resume text to analyze
            job_description: Optional job description for targeted analysis
        
        Returns:
            ResumeAnalysis object with detailed feedback
        """
        try:
            logger.info("Starting resume analysis")
            
            # Validate input
            if not resume_text or not resume_text.strip():
                raise ValueError("Resume text cannot be empty")
            
            # Clean and normalize the text
            cleaned_text = self._clean_resume_text(resume_text)
            
            # Use AI service to analyze the resume
            analysis = await self.ai_service.analyze_resume(
                resume_text=cleaned_text,
                job_description=job_description
            )
            
            # Enhance the analysis with additional insights
            enhanced_analysis = self._enhance_analysis(analysis, cleaned_text)
            
            logger.info(f"Resume analysis completed. Overall score: {enhanced_analysis.overall_score}")
            return enhanced_analysis
            
        except Exception as e:
            logger.error(f"Error in resume analysis: {str(e)}")
            raise Exception(f"Resume analysis failed: {str(e)}")
    
    async def optimize_resume(
        self, 
        resume_text: str, 
        job_description: Optional[str] = None,
        optimization_type: str = "general"
    ) -> ResumeOptimization:
        """
        Optimize a resume based on specified criteria
        
        Args:
            resume_text: The resume text to optimize
            job_description: Optional job description for targeted optimization
            optimization_type: Type of optimization to perform
        
        Returns:
            ResumeOptimization object with optimized text and changes
        """
        try:
            logger.info(f"Starting resume optimization (type: {optimization_type})")
            
            # Validate input
            if not resume_text or not resume_text.strip():
                raise ValueError("Resume text cannot be empty")
            
            # Clean the input text
            cleaned_text = self._clean_resume_text(resume_text)
            
            # Use AI service to optimize the resume
            optimization = await self.ai_service.optimize_resume(
                resume_text=cleaned_text,
                job_description=job_description,
                optimization_type=optimization_type
            )
            
            # Validate the optimization result
            if not optimization.optimized_text or not optimization.optimized_text.strip():
                raise Exception("AI service returned empty optimized text")
            
            # Calculate improvement metrics
            improvement_metrics = self._calculate_improvement_metrics(
                optimization.original_analysis, optimization
            )
            
            # Update the optimization with calculated metrics
            optimization.improvement_score = improvement_metrics['overall']
            optimization.grammar_improvement = improvement_metrics['grammar']
            optimization.keyword_improvement = improvement_metrics['keywords']
            optimization.tone_improvement = improvement_metrics['tone']
            
            logger.info(f"Resume optimization completed. Improvement score: {optimization.improvement_score}")
            return optimization
            
        except Exception as e:
            logger.error(f"Error in resume optimization: {str(e)}")
            raise Exception(f"Resume optimization failed: {str(e)}")
    
    async def match_job(self, resume_text: str, job_description: str) -> JobMatchResult:
        """
        Match a resume to a job description and provide targeted suggestions
        
        Args:
            resume_text: The resume text
            job_description: The job description to match against
        
        Returns:
            JobMatchResult with matching scores and recommendations
        """
        try:
            logger.info("Starting job matching analysis")
            
            # Validate inputs
            if not resume_text or not resume_text.strip():
                raise ValueError("Resume text cannot be empty")
            
            if not job_description or not job_description.strip():
                raise ValueError("Job description cannot be empty")
            
            # Clean the texts
            cleaned_resume = self._clean_resume_text(resume_text)
            cleaned_job_desc = self._clean_job_description(job_description)
            
            # Use AI service to match the resume to the job
            match_result = await self.ai_service.match_job(
                resume_text=cleaned_resume,
                job_description=cleaned_job_desc
            )
            
            # Validate the match result
            if match_result.match_score < 0 or match_result.match_score > 1:
                logger.warning(f"Invalid match score from AI service: {match_result.match_score}")
                match_result.match_score = max(0, min(1, match_result.match_score))
            
            logger.info(f"Job matching completed. Match score: {match_result.match_score}")
            return match_result
            
        except Exception as e:
            logger.error(f"Error in job matching: {str(e)}")
            raise Exception(f"Job matching failed: {str(e)}")
    
    def _clean_resume_text(self, text: str) -> str:
        """Clean and normalize resume text"""
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = ' '.join(text.split())
        
        # Remove common resume artifacts
        text = text.replace('\t', ' ')  # Replace tabs with spaces
        text = text.replace('\r', ' ')  # Replace carriage returns
        
        # Normalize line breaks
        text = text.replace('\n', ' ')
        
        # Remove multiple consecutive spaces
        import re
        text = re.sub(r'\s+', ' ', text)
        
        return text.strip()
    
    def _clean_job_description(self, text: str) -> str:
        """Clean and normalize job description text"""
        if not text:
            return ""
        
        # Similar cleaning as resume text
        text = ' '.join(text.split())
        text = text.replace('\t', ' ')
        text = text.replace('\r', ' ')
        text = text.replace('\n', ' ')
        
        import re
        text = re.sub(r'\s+', ' ', text)
        
        return text.strip()
    
    def _enhance_analysis(self, analysis: ResumeAnalysis, original_text: str) -> ResumeAnalysis:
        """Enhance the AI analysis with additional insights"""
        try:
            # Calculate text statistics
            word_count = len(original_text.split())
            char_count = len(original_text)
            
            # Enhance keyword analysis if needed
            if not analysis.keyword_analysis.found_keywords:
                analysis.keyword_analysis.found_keywords = self._extract_common_keywords(original_text)
            
            # Enhance tone analysis if needed
            if analysis.tone_analysis.current_tone == "unknown":
                analysis.tone_analysis.current_tone = self._detect_tone(original_text)
            
            # Add any missing suggestions based on scores
            additional_suggestions = self._generate_additional_suggestions(analysis)
            analysis.suggestions.extend(additional_suggestions)
            
            return analysis
            
        except Exception as e:
            logger.warning(f"Error enhancing analysis: {str(e)}")
            return analysis
    
    def _extract_common_keywords(self, text: str) -> List[str]:
        """Extract common keywords from text"""
        try:
            # Simple keyword extraction (in a real implementation, this could be more sophisticated)
            import re
            
            # Remove common words and punctuation
            text = re.sub(r'[^\w\s]', '', text.lower())
            words = text.split()
            
            # Filter out common stop words
            stop_words = {
                'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
                'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
                'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
                'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'
            }
            
            # Count word frequencies
            word_freq = {}
            for word in words:
                if word not in stop_words and len(word) > 2:
                    word_freq[word] = word_freq.get(word, 0) + 1
            
            # Return top keywords
            sorted_words = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)
            return [word for word, freq in sorted_words[:10]]
            
        except Exception as e:
            logger.warning(f"Error extracting keywords: {str(e)}")
            return []
    
    def _detect_tone(self, text: str) -> str:
        """Detect the tone of the resume text"""
        try:
            text_lower = text.lower()
            
            # Simple tone detection based on word patterns
            confident_words = ['achieved', 'developed', 'implemented', 'led', 'managed', 'created']
            professional_words = ['experience', 'skills', 'expertise', 'proficient', 'knowledge']
            casual_words = ['cool', 'awesome', 'guy', 'stuff', 'things']
            
            confident_count = sum(1 for word in confident_words if word in text_lower)
            professional_count = sum(1 for word in professional_words if word in text_lower)
            casual_count = sum(1 for word in casual_words if word in text_lower)
            
            if confident_count > professional_count and confident_count > casual_count:
                return "confident"
            elif professional_count > casual_count:
                return "professional"
            elif casual_count > 0:
                return "casual"
            else:
                return "neutral"
                
        except Exception as e:
            logger.warning(f"Error detecting tone: {str(e)}")
            return "neutral"
    
    def _generate_additional_suggestions(self, analysis: ResumeAnalysis) -> List[Suggestion]:
        """Generate additional suggestions based on analysis scores"""
        suggestions = []
        
        try:
            # Grammar suggestions
            if analysis.grammar_score < 80:
                suggestions.append(Suggestion(
                    category="grammar",
                    original_text="",
                    suggested_text="",
                    explanation="Consider using a grammar checker or having someone review your resume for spelling and grammar errors.",
                    priority="high" if analysis.grammar_score < 70 else "medium",
                    confidence=0.9
                ))
            
            # Keyword suggestions
            if analysis.keyword_score < 80:
                suggestions.append(Suggestion(
                    category="keywords",
                    original_text="",
                    suggested_text="",
                    explanation="Include more industry-specific keywords and skills that match your target job descriptions.",
                    priority="high" if analysis.keyword_score < 70 else "medium",
                    confidence=0.9
                ))
            
            # Tone suggestions
            if analysis.tone_score < 80:
                suggestions.append(Suggestion(
                    category="tone",
                    original_text="",
                    suggested_text="",
                    explanation="Use more action verbs and professional language to convey confidence and competence.",
                    priority="medium",
                    confidence=0.8
                ))
            
            # Format suggestions
            if analysis.format_score < 80:
                suggestions.append(Suggestion(
                    category="format",
                    original_text="",
                    suggested_text="",
                    explanation="Ensure consistent formatting, clear section headers, and proper spacing for better readability.",
                    priority="medium",
                    confidence=0.8
                ))
            
        except Exception as e:
            logger.warning(f"Error generating additional suggestions: {str(e)}")
        
        return suggestions
    
    def _calculate_improvement_metrics(
        self, 
        original_analysis: ResumeAnalysis, 
        optimization: ResumeOptimization
    ) -> Dict[str, float]:
        """Calculate improvement metrics between original and optimized versions"""
        try:
            # Calculate improvements based on score differences
            grammar_improvement = max(0, min(100, optimization.grammar_improvement))
            keyword_improvement = max(0, min(100, optimization.keyword_improvement))
            tone_improvement = max(0, min(100, optimization.tone_improvement))
            
            # Calculate overall improvement
            overall_improvement = (grammar_improvement + keyword_improvement + tone_improvement) / 3
            
            return {
                'overall': round(overall_improvement, 1),
                'grammar': round(grammar_improvement, 1),
                'keywords': round(keyword_improvement, 1),
                'tone': round(tone_improvement, 1)
            }
            
        except Exception as e:
            logger.warning(f"Error calculating improvement metrics: {str(e)}")
            return {
                'overall': 0.0,
                'grammar': 0.0,
                'keywords': 0.0,
                'tone': 0.0
            }
