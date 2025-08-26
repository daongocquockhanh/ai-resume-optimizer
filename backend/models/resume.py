from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class OptimizationType(str, Enum):
    """Types of resume optimization"""
    GENERAL = "general"
    GRAMMAR = "grammar"
    KEYWORDS = "keywords"
    TONE = "tone"
    FORMAT = "format"

class Suggestion(BaseModel):
    """Individual suggestion for resume improvement"""
    category: str = Field(..., description="Category of the suggestion")
    original_text: str = Field(..., description="Original text that needs improvement")
    suggested_text: str = Field(..., description="Improved version of the text")
    explanation: str = Field(..., description="Explanation of why this change is recommended")
    priority: str = Field(default="medium", description="Priority level: low, medium, high")
    confidence: float = Field(default=0.8, description="AI confidence in this suggestion (0-1)")

class GrammarIssue(BaseModel):
    """Grammar or spelling issue found in the resume"""
    issue_type: str = Field(..., description="Type of grammar issue")
    original_text: str = Field(..., description="Text with the issue")
    corrected_text: str = Field(..., description="Corrected version")
    line_number: Optional[int] = Field(None, description="Line number where issue occurs")
    explanation: str = Field(..., description="Explanation of the correction")

class KeywordAnalysis(BaseModel):
    """Analysis of keywords in the resume"""
    found_keywords: List[str] = Field(default_factory=list, description="Keywords found in the resume")
    missing_keywords: List[str] = Field(default_factory=list, description="Important keywords that are missing")
    keyword_density: Dict[str, float] = Field(default_factory=dict, description="Frequency of each keyword")
    suggestions: List[str] = Field(default_factory=list, description="Suggested keywords to add")

class ToneAnalysis(BaseModel):
    """Analysis of the tone and style of the resume"""
    current_tone: str = Field(..., description="Current tone of the resume")
    recommended_tone: str = Field(..., description="Recommended tone for the target role")
    tone_score: float = Field(..., description="Score indicating how well the tone matches the target (0-1)")
    suggestions: List[str] = Field(default_factory=list, description="Suggestions for tone improvement")

class ResumeAnalysis(BaseModel):
    """Complete analysis of a resume"""
    resume_id: Optional[str] = Field(None, description="Unique identifier for the resume")
    original_text: str = Field(..., description="Original resume text")
    analysis_timestamp: datetime = Field(default_factory=datetime.now, description="When the analysis was performed")
    
    # Overall scores
    overall_score: float = Field(..., description="Overall resume quality score (0-100)")
    grammar_score: float = Field(..., description="Grammar and spelling score (0-100)")
    keyword_score: float = Field(..., description="Keyword optimization score (0-100)")
    tone_score: float = Field(..., description="Tone and style score (0-100)")
    format_score: float = Field(..., description="Format and structure score (0-100)")
    
    # Detailed analysis
    suggestions: List[Suggestion] = Field(default_factory=list, description="List of improvement suggestions")
    grammar_issues: List[GrammarIssue] = Field(default_factory=list, description="Grammar and spelling issues")
    keyword_analysis: KeywordAnalysis = Field(..., description="Keyword analysis results")
    tone_analysis: ToneAnalysis = Field(..., description="Tone analysis results")
    
    # Job matching (if provided)
    job_match_score: Optional[float] = Field(None, description="How well the resume matches the job description (0-1)")
    job_specific_suggestions: List[str] = Field(default_factory=list, description="Job-specific improvement suggestions")

class ResumeOptimization(BaseModel):
    """Optimized version of a resume"""
    original_analysis: ResumeAnalysis = Field(..., description="Original analysis results")
    optimized_text: str = Field(..., description="Optimized resume text")
    optimization_type: OptimizationType = Field(..., description="Type of optimization performed")
    changes_made: List[Dict[str, Any]] = Field(..., description="Summary of changes made")
    optimization_timestamp: datetime = Field(default_factory=datetime.now, description="When optimization was performed")
    
    # Improvement metrics
    improvement_score: float = Field(..., description="Overall improvement score (0-100)")
    grammar_improvement: float = Field(..., description="Grammar improvement score (0-100)")
    keyword_improvement: float = Field(..., description="Keyword improvement score (0-100)")
    tone_improvement: float = Field(..., description="Tone improvement score (0-100)")

class JobMatchResult(BaseModel):
    """Result of matching a resume to a job description"""
    resume_id: Optional[str] = Field(None, description="Resume identifier")
    job_description: str = Field(..., description="Job description text")
    match_score: float = Field(..., description="Overall match score (0-1)")
    
    # Detailed matching scores
    skill_match_score: float = Field(..., description="Skills matching score (0-1)")
    experience_match_score: float = Field(..., description="Experience matching score (0-1)")
    keyword_match_score: float = Field(..., description="Keyword matching score (0-1)")
    
    # Recommendations
    skill_gaps: List[str] = Field(default_factory=list, description="Skills that are missing")
    experience_gaps: List[str] = Field(default_factory=list, description="Experience areas that need emphasis")
    keyword_recommendations: List[str] = Field(default_factory=list, description="Recommended keywords to add")
    overall_recommendations: List[str] = Field(default_factory=list, description="Overall improvement recommendations")
    
    match_timestamp: datetime = Field(default_factory=datetime.now, description="When the matching was performed")

class ResumeUploadResponse(BaseModel):
    """Response after uploading a resume"""
    success: bool = Field(..., description="Whether the upload was successful")
    resume_id: Optional[str] = Field(None, description="Unique identifier for the uploaded resume")
    message: str = Field(..., description="Response message")
    analysis: Optional[ResumeAnalysis] = Field(None, description="Analysis results if available")
    error: Optional[str] = Field(None, description="Error message if upload failed")
