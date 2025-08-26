# AI Resume Optimizer

A web application that helps users optimize their resumes using AI-powered analysis and suggestions. The app provides grammar improvements, tone optimization, keyword suggestions, and can match resumes to specific job descriptions.

## 🚀 Key Features

- **Resume Upload**: Support for PDF, DOCX, and Text formats
- **AI Analysis**: Grammar correction, tone improvement, and keyword optimization
- **Job Matching**: Tailored feedback based on specific job descriptions
- **Export Options**: Download improved versions in PDF or DOCX format
- **Dashboard**: Clean interface with before/after comparison
- **Real-time Processing**: Instant feedback and suggestions

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool

### Backend
- **Python 3.11+** - Backend runtime
- **FastAPI** - Modern, fast web framework
- **Uvicorn** - ASGI server
- **SQLAlchemy** - Database ORM
- **PostgreSQL** - Database (optional, can use SQLite for development)

### AI & File Processing
- **OpenAI API** - GPT models for text analysis and suggestions
- **PyMuPDF** - PDF processing and manipulation
- **python-docx** - DOCX file handling
- **Pillow** - Image processing for resume parsing

### File Handling
- **PyMuPDF** - PDF text extraction and manipulation
- **python-docx** - DOCX file reading and writing
- **python-multipart** - File upload handling

## 📁 Project Structure

```
ai-resume-optimizer/
├── frontend/          # React frontend application
├── backend/           # FastAPI backend application
├── docs/             # Project documentation
├── README.md         # This file
├── requirements.txt  # Python dependencies
└── docker-compose.yml # Docker setup (optional)
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- OpenAI API key

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables
Create a `.env` file in the backend directory:
```env
OPENAI_API_KEY=your_openai_api_key_here
DATABASE_URL=sqlite:///./resume_optimizer.db
SECRET_KEY=your_secret_key_here
```

## 🔧 Configuration

The application can be configured through environment variables or a config file. See the backend configuration section for more details.

## 📝 API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions, please open an issue in the GitHub repository.
