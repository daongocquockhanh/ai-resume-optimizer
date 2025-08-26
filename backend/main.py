from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import os
import tempfile
import shutil
from pathlib import Path
from typing import Optional, List
import json
import logging

from services.resume_analyzer import ResumeAnalyzer
from services.file_processor import FileProcessor
from services.ai_service import AIService
from models.resume import ResumeAnalysis, ResumeOptimization
from config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Resume Optimizer API",
    description="AI-powered resume optimization and analysis service",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
ai_service = AIService()
file_processor = FileProcessor()
resume_analyzer = ResumeAnalyzer(ai_service)

@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "AI Resume Optimizer API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "AI Resume Optimizer"}

@app.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: Optional[str] = Form(None)
):
    """
    Upload and analyze a resume
    
    Args:
        file: Resume file (PDF, DOCX, or TXT)
        job_description: Optional job description for targeted optimization
    
    Returns:
        Resume analysis results
    """
    try:
        # Validate file type
        allowed_extensions = {'.pdf', '.docx', '.txt'}
        file_extension = Path(file.filename).suffix.lower()
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail=f"File type not supported. Allowed: {', '.join(allowed_extensions)}"
            )
        
        # Process the file
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_extension) as temp_file:
            shutil.copyfileobj(file.file, temp_file)
            temp_file_path = temp_file.name
        
        try:
            # Extract text from the file
            resume_text = file_processor.extract_text(temp_file_path)
            
            # Analyze the resume
            analysis = await resume_analyzer.analyze_resume(
                resume_text=resume_text,
                job_description=job_description
            )
            
            return analysis
            
        finally:
            # Clean up temporary file
            os.unlink(temp_file_path)
            
    except Exception as e:
        logger.error(f"Error processing resume: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing resume: {str(e)}")

@app.post("/optimize-resume")
async def optimize_resume(
    resume_text: str = Form(...),
    job_description: Optional[str] = Form(None),
    optimization_type: str = Form("general")  # general, grammar, keywords, tone
):
    """
    Optimize a resume based on specified criteria
    
    Args:
        resume_text: The resume text to optimize
        job_description: Optional job description for targeted optimization
        optimization_type: Type of optimization to perform
    
    Returns:
        Optimized resume and suggestions
    """
    try:
        optimization = await resume_analyzer.optimize_resume(
            resume_text=resume_text,
            job_description=job_description,
            optimization_type=optimization_type
        )
        
        return optimization
        
    except Exception as e:
        logger.error(f"Error optimizing resume: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error optimizing resume: {str(e)}")

@app.post("/match-job")
async def match_job(
    resume_text: str = Form(...),
    job_description: str = Form(...)
):
    """
    Match a resume to a job description and provide targeted suggestions
    
    Args:
        resume_text: The resume text
        job_description: The job description to match against
    
    Returns:
        Matching score and targeted suggestions
    """
    try:
        match_result = await resume_analyzer.match_job(
            resume_text=resume_text,
            job_description=job_description
        )
        
        return match_result
        
    except Exception as e:
        logger.error(f"Error matching job: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error matching job: {str(e)}")

@app.post("/export-resume")
async def export_resume(
    resume_text: str = Form(...),
    format: str = Form("pdf")  # pdf or docx
):
    """
    Export optimized resume in specified format
    
    Args:
        resume_text: The optimized resume text
        format: Export format (pdf or docx)
    
    Returns:
        File download
    """
    try:
        if format.lower() == "pdf":
            file_path = file_processor.export_to_pdf(resume_text)
        elif format.lower() == "docx":
            file_path = file_processor.export_to_docx(resume_text)
        else:
            raise HTTPException(status_code=400, detail="Unsupported format. Use 'pdf' or 'docx'")
        
        filename = f"optimized_resume.{format.lower()}"
        return FileResponse(
            path=file_path,
            filename=filename,
            media_type=f"application/{format.lower()}"
        )
        
    except Exception as e:
        logger.error(f"Error exporting resume: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error exporting resume: {str(e)}")

@app.get("/supported-formats")
async def get_supported_formats():
    """Get list of supported file formats"""
    return {
        "input_formats": ["PDF", "DOCX", "TXT"],
        "output_formats": ["PDF", "DOCX"],
        "max_file_size": "10MB"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
