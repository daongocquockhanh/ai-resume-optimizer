import openai
import logging
from typing import List, Dict, Any, Optional
from config import settings
from models.resume import (
    ResumeAnalysis, Suggestion, GrammarIssue, KeywordAnalysis, 
    ToneAnalysis, ResumeOptimization, JobMatchResult
)

logger = logging.getLogger(__name__)

class AIService:
    """Service for handling AI-powered resume analysis and optimization"""
    
    def __init__(self):
        """Initialize the AI service with OpenAI configuration"""
        if not settings.openai_api_key:
            logger.warning("OpenAI API key not configured")
            return
            
        openai.api_key = settings.openai_api_key
        self.model = settings.openai_model
        self.max_tokens = settings.openai_max_tokens
        self.temperature = settings.openai_temperature
    
    async def analyze_resume(self, resume_text: str, job_description: Optional[str] = None) -> ResumeAnalysis:
        """
        Analyze a resume using AI to provide comprehensive feedback
        
        Args:
            resume_text: The resume text to analyze
            job_description: Optional job description for targeted analysis
        
        Returns:
            ResumeAnalysis object with detailed feedback
        """
        try:
            # Prepare the analysis prompt
            prompt = self._create_analysis_prompt(resume_text, job_description)
            
            # Get AI response
            response = await self._get_ai_response(prompt)
            
            # Parse the response into structured data
            analysis_data = self._parse_analysis_response(response, resume_text)
            
            return ResumeAnalysis(**analysis_data)
            
        except Exception as e:
            logger.error(f"Error analyzing resume: {str(e)}")
            # Return a basic analysis with error handling
            return self._create_fallback_analysis(resume_text, str(e))
    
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
            # Prepare the optimization prompt
            prompt = self._create_optimization_prompt(
                resume_text, job_description, optimization_type
            )
            
            # Get AI response
            response = await self._get_ai_response(prompt)
            
            # Parse the response and create optimization
            optimization_data = self._parse_optimization_response(
                response, resume_text, optimization_type
            )
            
            return ResumeOptimization(**optimization_data)
            
        except Exception as e:
            logger.error(f"Error optimizing resume: {str(e)}")
            raise Exception(f"Failed to optimize resume: {str(e)}")
    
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
            # Prepare the job matching prompt
            prompt = self._create_job_matching_prompt(resume_text, job_description)
            
            # Get AI response
            response = await self._get_ai_response(prompt)
            
            # Parse the response into structured data
            match_data = self._parse_job_matching_response(response, resume_text, job_description)
            
            return JobMatchResult(**match_data)
            
        except Exception as e:
            logger.error(f"Error matching job: {str(e)}")
            raise Exception(f"Failed to match job: {str(e)}")
    
    def _create_analysis_prompt(self, resume_text: str, job_description: Optional[str] = None) -> str:
        """Create the prompt for resume analysis"""
        base_prompt = f"""
        Analyze the following resume and provide comprehensive feedback. 
        Focus on grammar, tone, keywords, and overall structure.
        
        Resume:
        {resume_text}
        
        Please provide analysis in the following JSON format:
        {{
            "overall_score": 85,
            "grammar_score": 90,
            "keyword_score": 80,
            "tone_score": 85,
            "format_score": 88,
            "suggestions": [
                {{
                    "category": "grammar",
                    "original_text": "text with issue",
                    "suggested_text": "corrected text",
                    "explanation": "why this change is needed",
                    "priority": "high",
                    "confidence": 0.9
                }}
            ],
            "grammar_issues": [
                {{
                    "issue_type": "spelling",
                    "original_text": "incorrect text",
                    "corrected_text": "correct text",
                    "explanation": "correction explanation"
                }}
            ],
            "keyword_analysis": {{
                "found_keywords": ["keyword1", "keyword2"],
                "missing_keywords": ["missing1", "missing2"],
                "keyword_density": {{"keyword1": 0.05}},
                "suggestions": ["add this keyword", "emphasize that skill"]
            }},
            "tone_analysis": {{
                "current_tone": "professional",
                "recommended_tone": "confident",
                "tone_score": 0.8,
                "suggestions": ["make more confident", "use action verbs"]
            }}
        }}
        """
        
        if job_description:
            base_prompt += f"""
            
            Job Description:
            {job_description}
            
            Also provide:
            - job_match_score: 0.75
            - job_specific_suggestions: ["tailor to this role", "emphasize relevant experience"]
            """
        
        return base_prompt
    
    def _create_optimization_prompt(
        self, 
        resume_text: str, 
        job_description: Optional[str] = None,
        optimization_type: str = "general"
    ) -> str:
        """Create the prompt for resume optimization"""
        optimization_focus = {
            "grammar": "Focus on correcting grammar, spelling, and punctuation errors.",
            "keywords": "Focus on optimizing keywords and phrases for better ATS compatibility.",
            "tone": "Focus on improving the tone and style to be more professional and engaging.",
            "format": "Focus on improving the structure, formatting, and organization.",
            "general": "Provide comprehensive optimization covering all aspects."
        }
        
        prompt = f"""
        Optimize the following resume with focus on: {optimization_focus.get(optimization_type, "general optimization")}
        
        Resume:
        {resume_text}
        """
        
        if job_description:
            prompt += f"""
            
            Job Description:
            {job_description}
            
            Tailor the optimization to this specific role.
            """
        
        prompt += """
        
        Please provide the optimized resume and a summary of changes in this JSON format:
        {
            "optimized_text": "the complete optimized resume text",
            "changes_made": [
                {
                    "type": "grammar correction",
                    "description": "what was changed",
                    "impact": "how it improves the resume"
                }
            ],
            "improvement_score": 85,
            "grammar_improvement": 90,
            "keyword_improvement": 85,
            "tone_improvement": 88
        }
        """
        
        return prompt
    
    def _create_job_matching_prompt(self, resume_text: str, job_description: str) -> str:
        """Create the prompt for job matching analysis"""
        prompt = f"""
        Analyze how well the following resume matches the job description.
        Provide a comprehensive matching score and specific recommendations.
        
        Resume:
        {resume_text}
        
        Job Description:
        {job_description}
        
        Please provide analysis in this JSON format:
        {{
            "match_score": 0.75,
            "skill_match_score": 0.8,
            "experience_match_score": 0.7,
            "keyword_match_score": 0.8,
            "skill_gaps": ["missing skill 1", "missing skill 2"],
            "experience_gaps": ["need more experience in X", "emphasize Y experience"],
            "keyword_recommendations": ["add keyword 1", "use keyword 2"],
            "overall_recommendations": ["overall suggestion 1", "overall suggestion 2"]
        }}
        """
        
        return prompt
    
    async def _get_ai_response(self, prompt: str) -> str:
        """Get response from OpenAI API"""
        if not settings.openai_api_key:
            raise Exception("OpenAI API key not configured")
        
        try:
            response = openai.ChatCompletion.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an expert resume writer and career coach. Provide detailed, actionable feedback."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            logger.error(f"OpenAI API error: {str(e)}")
            raise Exception(f"AI service error: {str(e)}")
    
    def _parse_analysis_response(self, response: str, original_text: str) -> Dict[str, Any]:
        """Parse AI response into structured analysis data"""
        try:
            # Try to extract JSON from the response
            import json
            import re
            
            # Find JSON content in the response
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                data = json.loads(json_match.group())
            else:
                # Fallback: try to parse the entire response
                data = json.loads(response)
            
            # Ensure required fields exist
            data['original_text'] = original_text
            data['resume_id'] = None  # Will be set by the database
            
            return data
            
        except Exception as e:
            logger.error(f"Error parsing AI response: {str(e)}")
            # Return fallback analysis
            return self._create_fallback_analysis(original_text, "Failed to parse AI response")
    
    def _parse_optimization_response(
        self, 
        response: str, 
        original_text: str, 
        optimization_type: str
    ) -> Dict[str, Any]:
        """Parse AI response into optimization data"""
        try:
            import json
            import re
            
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                data = json.loads(json_match.group())
            else:
                data = json.loads(response)
            
            # Create a basic analysis for the original text
            original_analysis = ResumeAnalysis(
                original_text=original_text,
                overall_score=70.0,
                grammar_score=75.0,
                keyword_score=70.0,
                tone_score=75.0,
                format_score=70.0,
                suggestions=[],
                grammar_issues=[],
                keyword_analysis=KeywordAnalysis(
                    found_keywords=[],
                    missing_keywords=[],
                    keyword_density={},
                    suggestions=[]
                ),
                tone_analysis=ToneAnalysis(
                    current_tone="neutral",
                    recommended_tone="professional",
                    tone_score=0.7,
                    suggestions=[]
                )
            )
            
            data['original_analysis'] = original_analysis
            data['optimization_type'] = optimization_type
            
            return data
            
        except Exception as e:
            logger.error(f"Error parsing optimization response: {str(e)}")
            raise Exception(f"Failed to parse optimization response: {str(e)}")
    
    def _parse_job_matching_response(
        self, 
        response: str, 
        resume_text: str, 
        job_description: str
    ) -> Dict[str, Any]:
        """Parse AI response into job matching data"""
        try:
            import json
            import re
            
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                data = json.loads(json_match.group())
            else:
                data = json.loads(response)
            
            data['resume_id'] = None
            data['job_description'] = job_description
            
            return data
            
        except Exception as e:
            logger.error(f"Error parsing job matching response: {str(e)}")
            raise Exception(f"Failed to parse job matching response: {str(e)}")
    
    def _create_fallback_analysis(self, resume_text: str, error_message: str) -> ResumeAnalysis:
        """Create a fallback analysis when AI service fails"""
        return ResumeAnalysis(
            original_text=resume_text,
            overall_score=50.0,
            grammar_score=50.0,
            keyword_score=50.0,
            tone_score=50.0,
            format_score=50.0,
            suggestions=[
                Suggestion(
                    category="system",
                    original_text="",
                    suggested_text="",
                    explanation=f"AI analysis failed: {error_message}. Please try again or contact support.",
                    priority="high",
                    confidence=1.0
                )
            ],
            grammar_issues=[],
            keyword_analysis=KeywordAnalysis(
                found_keywords=[],
                missing_keywords=[],
                keyword_density={},
                suggestions=[]
            ),
            tone_analysis=ToneAnalysis(
                current_tone="unknown",
                recommended_tone="professional",
                tone_score=0.5,
                suggestions=["Unable to analyze tone due to system error"]
            )
        )
