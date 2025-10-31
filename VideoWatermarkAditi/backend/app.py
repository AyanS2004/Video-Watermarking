"""
Flask Backend API for Video Watermarking System
Provides REST endpoints for watermark embedding, extraction, and analysis
"""

from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import sys
import json
import numpy as np
import cv2
from datetime import datetime
import base64
from io import BytesIO
from PIL import Image

# Add parent directory to path to import watermarking system
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'Video_Watermarking'))
from video_watermark_system import VideoWatermarkSystem, create_sample_watermark

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# Configuration
UPLOAD_FOLDER = 'uploads'
RESULTS_FOLDER = 'results'
ALLOWED_VIDEO_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv'}
ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['RESULTS_FOLDER'] = RESULTS_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB max file size

# Create necessary directories
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(RESULTS_FOLDER, exist_ok=True)
os.makedirs(os.path.join(RESULTS_FOLDER, 'attacks'), exist_ok=True)
os.makedirs(os.path.join(RESULTS_FOLDER, 'watermarks'), exist_ok=True)

# Global watermark system instance
watermark_system = None


def allowed_video_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_VIDEO_EXTENSIONS


def allowed_image_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_IMAGE_EXTENSIONS


def numpy_to_base64(array):
    """Convert numpy array to base64 string for transmission"""
    # Normalize to 0-255
    max_val = float(np.max(array))  # Ensure scalar
    if max_val <= 1:
        array = (array * 255).astype(np.uint8)
    else:
        array = array.astype(np.uint8)
    
    # Convert to PIL Image
    img = Image.fromarray(array)
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    return f"data:image/png;base64,{img_str}"


def base64_to_numpy(base64_str):
    """Convert base64 string to numpy array"""
    # Remove data URL prefix if present
    if ',' in base64_str:
        base64_str = base64_str.split(',')[1]
    
    img_data = base64.b64decode(base64_str)
    img = Image.open(BytesIO(img_data))
    return np.array(img)


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})


@app.route('/api/video/info', methods=['POST'])
def get_video_info():
    """Get information about uploaded video"""
    try:
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400
        
        file = request.files['video']
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        if not allowed_video_file(file.filename):
            return jsonify({'error': 'Invalid video file format'}), 400
        
        # Save video temporarily
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        unique_filename = f"{timestamp}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        file.save(filepath)
        
        # Get video properties
        cap = cv2.VideoCapture(filepath)
        info = {
            'filename': unique_filename,
            'fps': int(cap.get(cv2.CAP_PROP_FPS)),
            'width': int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            'height': int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
            'total_frames': int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
            'duration': int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) / cap.get(cv2.CAP_PROP_FPS),
            'filepath': filepath
        }
        cap.release()
        
        return jsonify(info)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/watermark/create-sample', methods=['POST'])
def create_sample_wm():
    """Create a sample watermark"""
    try:
        data = request.get_json()
        size = data.get('size', [64, 64])
        
        watermark = create_sample_watermark(tuple(size))
        watermark_b64 = numpy_to_base64(watermark)
        
        return jsonify({
            'watermark': watermark_b64,
            'shape': watermark.shape
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/watermark/embed', methods=['POST'])
def embed_watermark():
    """Embed watermark into video"""
    global watermark_system
    
    try:
        # Get parameters
        video_path = request.form.get('video_path')
        watermark_data = request.form.get('watermark')
        alpha = float(request.form.get('alpha', 0.1))
        motion_threshold = float(request.form.get('motion_threshold', 30.0))
        frame_skip = int(request.form.get('frame_skip', 5))
        
        if not video_path or not os.path.exists(video_path):
            return jsonify({'error': 'Video file not found'}), 400
        
        # Convert watermark from base64
        watermark = base64_to_numpy(watermark_data)
        if len(watermark.shape) == 3:
            watermark = cv2.cvtColor(watermark, cv2.COLOR_RGB2GRAY)
        # Ensure binary watermark (0 or 1)
        watermark = np.where(watermark > 128, 1, 0).astype(np.uint8)
        
        # Initialize watermark system
        watermark_system = VideoWatermarkSystem(
            alpha=alpha,
            motion_threshold=motion_threshold,
            frame_skip=frame_skip
        )
        
        # Generate output path
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        output_filename = f"watermarked_{timestamp}.mp4"
        output_path = os.path.join(app.config['RESULTS_FOLDER'], output_filename)
        
        # Embed watermark
        embedding_report = watermark_system.embed_watermark_video(
            video_path, watermark, output_path
        )
        
        # Convert motion scores to list for JSON serialization
        motion_scores = watermark_system.motion_scores.tolist() if hasattr(watermark_system.motion_scores, 'tolist') else []
        
        return jsonify({
            'success': True,
            'watermarked_video': output_filename,
            'embedding_report': {
                'total_frames': embedding_report['total_frames'],
                'watermarked_frames': embedding_report['watermarked_frames'],
                'watermark_positions': embedding_report['watermark_positions'],
                'motion_scores': motion_scores,
                'motion_analysis': embedding_report['motion_analysis']
            }
        })
    
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500


@app.route('/api/watermark/extract', methods=['POST'])
def extract_watermark():
    """Extract watermark from video"""
    global watermark_system
    
    try:
        data = request.get_json()
        watermarked_video = data.get('watermarked_video')
        original_video = data.get('original_video')
        watermark_shape = data.get('watermark_shape', [64, 64])
        
        watermarked_path = os.path.join(app.config['RESULTS_FOLDER'], watermarked_video)
        original_path = original_video if original_video and os.path.exists(original_video) else None
        
        if not os.path.exists(watermarked_path):
            return jsonify({'error': 'Watermarked video not found'}), 400
        
        if watermark_system is None:
            return jsonify({'error': 'Watermark system not initialized. Please embed a watermark first.'}), 400
        
        # Extract watermark
        extracted_watermark, extraction_report = watermark_system.extract_watermark_video(
            watermarked_path, tuple(watermark_shape), original_path
        )
        
        # Convert to base64
        extracted_wm_b64 = numpy_to_base64(extracted_watermark)
        
        return jsonify({
            'success': True,
            'extracted_watermark': extracted_wm_b64,
            'extraction_report': {
                'extracted_frames': extraction_report['extracted_frames'],
                'average_confidence': float(extraction_report['average_confidence']),
                'extraction_method': extraction_report['extraction_method']
            }
        })
    
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500


@app.route('/api/watermark/test-robustness', methods=['POST'])
def test_robustness():
    """Test watermark robustness against various attacks"""
    global watermark_system
    
    try:
        data = request.get_json()
        watermarked_video = data.get('watermarked_video')
        original_video = data.get('original_video')
        original_watermark_data = data.get('original_watermark')
        watermark_shape = data.get('watermark_shape', [64, 64])
        
        watermarked_path = os.path.join(app.config['RESULTS_FOLDER'], watermarked_video)
        original_path = original_video if original_video and os.path.exists(original_video) else None
        
        if not os.path.exists(watermarked_path):
            return jsonify({'error': 'Watermarked video not found'}), 400
        
        if watermark_system is None:
            return jsonify({'error': 'Watermark system not initialized'}), 400
        
        # Convert original watermark from base64
        original_watermark = base64_to_numpy(original_watermark_data)
        if len(original_watermark.shape) == 3:
            original_watermark = cv2.cvtColor(original_watermark, cv2.COLOR_RGB2GRAY)
        # Ensure binary watermark (0 or 1)
        original_watermark = np.where(original_watermark > 128, 1, 0).astype(np.uint8)
        
        # Apply attacks
        attacks_dir = os.path.join(app.config['RESULTS_FOLDER'], 'attacks')
        attack_paths = watermark_system.apply_attacks(watermarked_path, attacks_dir)
        
        # Extract watermarks from attacked videos
        extracted_watermarks = {}
        
        # Extract from original watermarked video (no attack)
        original_extracted, original_report = watermark_system.extract_watermark_video(
            watermarked_path, tuple(watermark_shape), original_path
        )
        extracted_watermarks['no_attack'] = (original_extracted, original_report)
        
        # Extract from attacked videos
        for attack_type, attack_video_path in attack_paths.items():
            if os.path.exists(attack_video_path):
                extracted_wm, extraction_report = watermark_system.extract_watermark_video(
                    attack_video_path, tuple(watermark_shape), original_path
                )
                extracted_watermarks[attack_type] = (extracted_wm, extraction_report)
        
        # Evaluate robustness
        robustness_metrics = watermark_system.evaluate_robustness(
            original_watermark, extracted_watermarks
        )
        
        # Convert extracted watermarks to base64
        extracted_wm_images = {}
        for attack_type, (extracted_wm, _) in extracted_watermarks.items():
            extracted_wm_images[attack_type] = numpy_to_base64(extracted_wm)
        
        return jsonify({
            'success': True,
            'robustness_metrics': robustness_metrics,
            'extracted_watermarks': extracted_wm_images,
            'attack_videos': {k: os.path.basename(v) for k, v in attack_paths.items()}
        })
    
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500


@app.route('/api/download/<path:filename>', methods=['GET'])
def download_file(filename):
    """Download a result file"""
    try:
        # Check in results folder
        filepath = os.path.join(app.config['RESULTS_FOLDER'], filename)
        if os.path.exists(filepath):
            return send_file(filepath, as_attachment=True)
        
        # Check in attacks folder
        filepath = os.path.join(app.config['RESULTS_FOLDER'], 'attacks', filename)
        if os.path.exists(filepath):
            return send_file(filepath, as_attachment=True)
        
        return jsonify({'error': 'File not found'}), 404
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/video/<path:filename>', methods=['GET'])
def stream_video(filename):
    """Stream video file"""
    try:
        filepath = os.path.join(app.config['RESULTS_FOLDER'], filename)
        if os.path.exists(filepath):
            return send_file(filepath, mimetype='video/mp4')
        
        return jsonify({'error': 'Video not found'}), 404
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

