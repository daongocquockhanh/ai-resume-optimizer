import os
import tempfile
import logging
from pathlib import Path
from typing import Optional
import fitz  # PyMuPDF
from docx import Document
from PIL import Image
import io

logger = logging.getLogger(__name__)

class FileProcessor:
    """Service for processing different file formats (PDF, DOCX, TXT)"""
    
    def __init__(self):
        """Initialize the file processor"""
        self.supported_extensions = {'.pdf', '.docx', '.txt'}
        self.max_file_size = 10 * 1024 * 1024  # 10MB
    
    def extract_text(self, file_path: str) -> str:
        """
        Extract text from a file based on its extension
        
        Args:
            file_path: Path to the file to process
        
        Returns:
            Extracted text content
        
        Raises:
            ValueError: If file format is not supported
            Exception: If text extraction fails
        """
        file_path = Path(file_path)
        
        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")
        
        file_extension = file_path.suffix.lower()
        
        if file_extension not in self.supported_extensions:
            raise ValueError(f"Unsupported file format: {file_extension}")
        
        try:
            if file_extension == '.pdf':
                return self._extract_from_pdf(file_path)
            elif file_extension == '.docx':
                return self._extract_from_docx(file_path)
            elif file_extension == '.txt':
                return self._extract_from_txt(file_path)
            else:
                raise ValueError(f"Unsupported file format: {file_extension}")
                
        except Exception as e:
            logger.error(f"Error extracting text from {file_path}: {str(e)}")
            raise Exception(f"Failed to extract text: {str(e)}")
    
    def _extract_from_pdf(self, file_path: Path) -> str:
        """Extract text from PDF file using PyMuPDF"""
        try:
            doc = fitz.open(file_path)
            text = ""
            
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                text += page.get_text()
            
            doc.close()
            
            # Clean up the extracted text
            text = self._clean_text(text)
            
            if not text.strip():
                logger.warning(f"PDF {file_path} appears to be empty or unreadable")
                return "Unable to extract text from PDF. The file may be image-based or corrupted."
            
            return text
            
        except Exception as e:
            logger.error(f"Error processing PDF {file_path}: {str(e)}")
            raise Exception(f"PDF processing failed: {str(e)}")
    
    def _extract_from_docx(self, file_path: Path) -> str:
        """Extract text from DOCX file using python-docx"""
        try:
            doc = Document(file_path)
            text = ""
            
            # Extract text from paragraphs
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
            
            # Extract text from tables
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        text += cell.text + "\t"
                    text += "\n"
            
            # Clean up the extracted text
            text = self._clean_text(text)
            
            if not text.strip():
                logger.warning(f"DOCX {file_path} appears to be empty")
                return "Unable to extract text from DOCX file."
            
            return text
            
        except Exception as e:
            logger.error(f"Error processing DOCX {file_path}: {str(e)}")
            raise Exception(f"DOCX processing failed: {str(e)}")
    
    def _extract_from_txt(self, file_path: Path) -> str:
        """Extract text from plain text file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                text = file.read()
            
            # Clean up the extracted text
            text = self._clean_text(text)
            
            if not text.strip():
                logger.warning(f"TXT {file_path} appears to be empty")
                return "Text file is empty."
            
            return text
            
        except Exception as e:
            logger.error(f"Error processing TXT {file_path}: {str(e)}")
            raise Exception(f"Text file processing failed: {str(e)}")
    
    def _clean_text(self, text: str) -> str:
        """Clean and normalize extracted text"""
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = ' '.join(text.split())
        
        # Remove common PDF artifacts
        text = text.replace('\x00', '')  # Remove null characters
        text = text.replace('\x0c', ' ')  # Replace form feed with space
        
        # Normalize line breaks
        text = text.replace('\r\n', '\n').replace('\r', '\n')
        
        # Remove multiple consecutive newlines
        import re
        text = re.sub(r'\n\s*\n', '\n\n', text)
        
        return text.strip()
    
    def export_to_pdf(self, text: str) -> str:
        """
        Export text to PDF format
        
        Args:
            text: The text content to export
        
        Returns:
            Path to the generated PDF file
        """
        try:
            # Create a temporary PDF file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as temp_file:
                temp_path = temp_file.name
            
            # Create PDF using PyMuPDF
            doc = fitz.open()
            page = doc.new_page()
            
            # Split text into lines that fit on the page
            lines = self._split_text_for_pdf(text)
            
            y_position = 50
            for line in lines:
                if y_position > 750:  # Start new page if needed
                    page = doc.new_page()
                    y_position = 50
                
                page.insert_text((50, y_position), line, fontsize=11)
                y_position += 15
            
            # Save the PDF
            doc.save(temp_path)
            doc.close()
            
            logger.info(f"PDF exported successfully to {temp_path}")
            return temp_path
            
        except Exception as e:
            logger.error(f"Error exporting to PDF: {str(e)}")
            raise Exception(f"PDF export failed: {str(e)}")
    
    def export_to_docx(self, text: str) -> str:
        """
        Export text to DOCX format
        
        Args:
            text: The text content to export
        
        Returns:
            Path to the generated DOCX file
        """
        try:
            # Create a temporary DOCX file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.docx') as temp_file:
                temp_path = temp_file.name
            
            # Create DOCX using python-docx
            doc = Document()
            
            # Split text into paragraphs
            paragraphs = text.split('\n\n')
            
            for paragraph_text in paragraphs:
                if paragraph_text.strip():
                    paragraph = doc.add_paragraph(paragraph_text.strip())
                    # Set some basic formatting
                    paragraph.style = 'Normal'
            
            # Save the document
            doc.save(temp_path)
            
            logger.info(f"DOCX exported successfully to {temp_path}")
            return temp_path
            
        except Exception as e:
            logger.error(f"Error exporting to DOCX: {str(e)}")
            raise Exception(f"DOCX export failed: {str(e)}")
    
    def _split_text_for_pdf(self, text: str, max_chars_per_line: int = 80) -> list:
        """Split text into lines that fit on a PDF page"""
        lines = []
        paragraphs = text.split('\n\n')
        
        for paragraph in paragraphs:
            if len(paragraph) <= max_chars_per_line:
                lines.append(paragraph.strip())
            else:
                # Split long paragraphs
                words = paragraph.split()
                current_line = ""
                
                for word in words:
                    if len(current_line + " " + word) <= max_chars_per_line:
                        current_line += (" " + word) if current_line else word
                    else:
                        if current_line:
                            lines.append(current_line.strip())
                        current_line = word
                
                if current_line:
                    lines.append(current_line.strip())
            
            # Add empty line between paragraphs
            lines.append("")
        
        return [line for line in lines if line.strip()]
    
    def validate_file(self, file_path: str) -> bool:
        """
        Validate if a file can be processed
        
        Args:
            file_path: Path to the file to validate
        
        Returns:
            True if file is valid, False otherwise
        """
        try:
            file_path = Path(file_path)
            
            # Check if file exists
            if not file_path.exists():
                logger.error(f"File does not exist: {file_path}")
                return False
            
            # Check file size
            file_size = file_path.stat().st_size
            if file_size > self.max_file_size:
                logger.error(f"File too large: {file_size} bytes (max: {self.max_file_size})")
                return False
            
            # Check file extension
            file_extension = file_path.suffix.lower()
            if file_extension not in self.supported_extensions:
                logger.error(f"Unsupported file extension: {file_extension}")
                return False
            
            return True
            
        except Exception as e:
            logger.error(f"Error validating file {file_path}: {str(e)}")
            return False
    
    def get_file_info(self, file_path: str) -> dict:
        """
        Get information about a file
        
        Args:
            file_path: Path to the file
        
        Returns:
            Dictionary with file information
        """
        try:
            file_path = Path(file_path)
            
            if not file_path.exists():
                raise FileNotFoundError(f"File not found: {file_path}")
            
            stat = file_path.stat()
            
            return {
                "filename": file_path.name,
                "extension": file_path.suffix.lower(),
                "size_bytes": stat.st_size,
                "size_mb": round(stat.st_size / (1024 * 1024), 2),
                "created": stat.st_ctime,
                "modified": stat.st_mtime,
                "is_readable": os.access(file_path, os.R_OK),
                "supported": file_path.suffix.lower() in self.supported_extensions
            }
            
        except Exception as e:
            logger.error(f"Error getting file info for {file_path}: {str(e)}")
            raise Exception(f"Failed to get file info: {str(e)}")
