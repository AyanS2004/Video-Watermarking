# Video Watermarking Backend API

Flask-based REST API for the Video Watermarking System.

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Run server
python app.py
```

Server runs at `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /api/health
```

### Video Upload
```
POST /api/video/info
Content-Type: multipart/form-data
Body: { video: <file> }
```

### Create Sample Watermark
```
POST /api/watermark/create-sample
Content-Type: application/json
Body: { size: [64, 64] }
```

### Embed Watermark
```
POST /api/watermark/embed
Content-Type: multipart/form-data
Body: {
  video_path: <string>,
  watermark: <base64>,
  alpha: <float>,
  motion_threshold: <float>,
  frame_skip: <int>
}
```

### Extract Watermark
```
POST /api/watermark/extract
Content-Type: application/json
Body: {
  watermarked_video: <string>,
  original_video: <string>,
  watermark_shape: [64, 64]
}
```

### Test Robustness
```
POST /api/watermark/test-robustness
Content-Type: application/json
Body: {
  watermarked_video: <string>,
  original_video: <string>,
  original_watermark: <base64>,
  watermark_shape: [64, 64]
}
```

### Stream/Download Video
```
GET /api/video/<filename>
GET /api/download/<filename>
```

## Configuration

- `UPLOAD_FOLDER`: uploads/
- `RESULTS_FOLDER`: results/
- `MAX_CONTENT_LENGTH`: 500MB

## Requirements

- Python 3.8+
- FFmpeg (must be in PATH)
- See requirements.txt for Python packages

