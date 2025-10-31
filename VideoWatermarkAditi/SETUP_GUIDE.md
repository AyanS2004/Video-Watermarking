# Video Watermarking System - Setup Guide

Complete setup instructions for the Video Watermarking System with React frontend and Flask backend.

## 📋 Prerequisites

### Required Software
1. **Python 3.8 or higher**
   - Download: https://www.python.org/downloads/
   - Verify: `python --version` or `python3 --version`

2. **Node.js 16 or higher**
   - Download: https://nodejs.org/
   - Verify: `node --version`

3. **FFmpeg** (Required for video processing)
   - **Windows**: 
     - Download from https://ffmpeg.org/download.html
     - Extract and add to System PATH
     - Verify: `ffmpeg -version`
   - **Mac**: 
     ```bash
     brew install ffmpeg
     ```
   - **Linux**: 
     ```bash
     sudo apt-get install ffmpeg
     ```

### Optional (Recommended)
- Git for version control
- Python virtual environment tool (venv, conda)

## 🚀 Installation Steps

### Step 1: Navigate to Project Directory
```bash
cd VideoWatermarkAditi
```

### Step 2: Backend Setup

#### 2.1 Navigate to Backend
```bash
cd backend
```

#### 2.2 Create Virtual Environment (Recommended)
**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Mac/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

#### 2.3 Install Python Dependencies
```bash
pip install -r requirements.txt
```

This will install:
- Flask & Flask-CORS
- OpenCV, NumPy, SciPy
- PyWavelets
- Matplotlib, Pillow
- scikit-image, scikit-learn
- And other required packages

#### 2.4 Verify Installation
```bash
python -c "import cv2, flask, numpy, pywt; print('All packages installed successfully!')"
```

### Step 3: Frontend Setup

#### 3.1 Navigate to Frontend (from project root)
```bash
cd ../frontend
```

#### 3.2 Install Node Dependencies
```bash
npm install
```

This will install:
- React & React DOM
- Vite
- TailwindCSS
- Axios, Recharts
- Lucide React
- And other required packages

#### 3.3 Verify Installation
```bash
npm list react vite tailwindcss
```

## ▶️ Running the Application

### Option 1: Using Startup Scripts (Easiest)

**Windows:**
```bash
# Terminal 1 - Backend
start-backend.bat

# Terminal 2 - Frontend  
start-frontend.bat
```

**Mac/Linux:**
```bash
# Terminal 1 - Backend
chmod +x start-backend.sh
./start-backend.sh

# Terminal 2 - Frontend
chmod +x start-frontend.sh
./start-frontend.sh
```

### Option 2: Manual Start

**Terminal 1 - Start Backend:**
```bash
cd backend
python app.py
# Server runs at http://localhost:5000
```

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
# Frontend runs at http://localhost:5173
```

### Option 3: Using npm/python directly

**Backend (from VideoWatermarkAditi directory):**
```bash
cd backend && python app.py
```

**Frontend (from VideoWatermarkAditi directory):**
```bash
cd frontend && npm run dev
```

## 🌐 Access the Application

1. Ensure both backend and frontend are running
2. Open your web browser
3. Navigate to: **http://localhost:5173**
4. You should see the Video Watermarking System interface

## 🧪 Testing the Setup

### 1. Backend Health Check
Open your browser or use curl:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-..."
}
```

### 2. Frontend Connection
- Open http://localhost:5173
- You should see the main interface with navigation tabs
- Check browser console for any errors (F12)

### 3. End-to-End Test
1. Upload a sample video (any MP4 file)
2. Create a sample watermark
3. Try embedding with default parameters
4. If successful, your setup is complete!

## 🐛 Troubleshooting

### Backend Issues

#### Issue: "ModuleNotFoundError: No module named 'cv2'"
**Solution:**
```bash
pip install opencv-python
```

#### Issue: "FFmpeg not found"
**Solution:**
- Verify FFmpeg installation: `ffmpeg -version`
- Add FFmpeg to system PATH
- Restart terminal/command prompt after PATH update

#### Issue: "Port 5000 already in use"
**Solution:**
Edit `backend/app.py`, change the port:
```python
app.run(debug=True, host='0.0.0.0', port=5001)
```
Also update `API_BASE_URL` in frontend components.

#### Issue: "ImportError: DLL load failed"
**Solution (Windows):**
```bash
pip install opencv-python-headless
```

### Frontend Issues

#### Issue: "npm: command not found"
**Solution:**
- Install Node.js from https://nodejs.org/
- Restart terminal
- Verify: `node --version`

#### Issue: "Failed to fetch" or API errors
**Solution:**
- Ensure backend is running on port 5000
- Check `API_BASE_URL` in components (should be `http://localhost:5000/api`)
- Verify CORS is enabled in backend
- Check browser console for specific error

#### Issue: "EADDRINUSE: address already in use"
**Solution:**
- Kill process using port 5173
- Or change port in `vite.config.js`

#### Issue: Charts not rendering
**Solution:**
```bash
npm install recharts --save
```

### General Issues

#### Issue: "Permission denied"
**Mac/Linux:**
```bash
chmod +x start-backend.sh start-frontend.sh
```

#### Issue: Virtual environment not activating
**Windows:**
```bash
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 📦 Project Structure

```
VideoWatermarkAditi/
├── backend/                     # Flask API
│   ├── app.py                  # Main API server
│   ├── requirements.txt        # Python dependencies
│   ├── uploads/               # Video uploads (created automatically)
│   └── results/               # Processed results (created automatically)
│
├── frontend/                   # React App
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── App.jsx           # Main app component
│   │   └── index.css         # Tailwind styles
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite configuration
│
├── Video_Watermarking/        # Core algorithms
│   ├── video_watermark_system.py
│   └── demo.py
│
├── start-backend.bat/.sh      # Quick start scripts
├── start-frontend.bat/.sh
├── README.md                  # Main documentation
└── SETUP_GUIDE.md            # This file
```

## 🔧 Configuration

### Backend Configuration
Edit `backend/app.py`:
- `UPLOAD_FOLDER`: Upload directory
- `RESULTS_FOLDER`: Results directory  
- `MAX_CONTENT_LENGTH`: Max file size (default: 500MB)
- Port: Change in `app.run(port=5000)`

### Frontend Configuration
Edit components (VideoUpload.jsx, etc.):
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Change if backend runs on different port.

## 🎯 Next Steps

1. ✅ Complete setup following this guide
2. ✅ Test with a sample video
3. ✅ Explore all features (upload, embed, extract, test)
4. ✅ Review the main README.md for usage details
5. ✅ Check out the technical documentation

## 📚 Additional Resources

- **Main README**: `README.md` - Complete feature documentation
- **Backend API**: `backend/README.md` - API endpoints
- **Frontend Guide**: `frontend/README.md` - Component details
- **Core Algorithm**: `Video_Watermarking/README.md` - Technical details

## ⚠️ Important Notes

1. **FFmpeg is required** - The system will not work without it
2. **Run both servers** - Frontend and backend must be running simultaneously
3. **File sizes** - Large videos may take several minutes to process
4. **Browser compatibility** - Use modern browsers (Chrome, Firefox, Edge, Safari)
5. **Port conflicts** - Ensure ports 5000 and 5173 are available

## 💡 Tips

- **First time**: Start with a short video (< 10 seconds) to test
- **Performance**: Larger watermarks and videos take longer to process
- **Parameters**: Default parameters work well for most videos
- **Robustness testing**: Takes 3-5 minutes depending on video length
- **Results**: Download reports for detailed analysis

## 🆘 Need Help?

1. Check this guide's troubleshooting section
2. Review error messages in:
   - Backend terminal
   - Frontend terminal  
   - Browser console (F12)
3. Verify all prerequisites are installed
4. Ensure FFmpeg is properly installed and in PATH

## ✅ Setup Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] FFmpeg installed and in PATH
- [ ] Backend dependencies installed (`pip install -r requirements.txt`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend server running (port 5000)
- [ ] Frontend server running (port 5173)
- [ ] Can access http://localhost:5173
- [ ] Backend health check passes
- [ ] Successfully uploaded a test video

---

**Congratulations!** 🎉 If you've completed all steps, your Video Watermarking System is ready to use!

