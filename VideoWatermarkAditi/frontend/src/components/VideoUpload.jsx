import { useState } from 'react';
import { Upload, Video, CheckCircle, Loader } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

function VideoUpload({ videoInfo, setVideoInfo, onNext }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('video', file);

      const response = await axios.post(`${API_BASE_URL}/video/info`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setVideoInfo(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload video');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Video className="mx-auto h-16 w-16 text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-white mb-2">Upload Video</h2>
        <p className="text-slate-300">
          Upload a video file to begin the watermarking process
        </p>
      </div>

      {!videoInfo ? (
        <div className="mt-8">
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-slate-700/30 border-slate-600 hover:bg-slate-700/50 hover:border-blue-500 transition-all duration-200">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              {uploading ? (
                <>
                  <Loader className="w-12 h-12 text-blue-400 animate-spin mb-4" />
                  <p className="text-sm text-slate-300">Uploading and analyzing...</p>
                </>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-slate-400 mb-4" />
                  <p className="mb-2 text-sm text-slate-300">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-slate-400">
                    MP4, AVI, MOV, MKV (MAX. 500MB)
                  </p>
                </>
              )}
            </div>
            <input
              type="file"
              className="hidden"
              accept="video/mp4,video/avi,video/mov,video/x-msvideo,video/quicktime"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </label>

          {error && (
            <div className="mt-4 p-4 bg-red-900/30 border border-red-500 rounded-lg text-red-300">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-green-400 mb-4">
            <CheckCircle size={24} />
            <span className="font-semibold">Video uploaded successfully!</span>
          </div>

          <div className="bg-slate-700/50 rounded-lg p-6 space-y-3">
            <h3 className="text-xl font-semibold text-white mb-4">Video Information</h3>
            
            <div className="grid grid-cols-2 gap-4 text-slate-300">
              <div>
                <span className="text-slate-400">Filename:</span>
                <p className="font-medium text-white">{videoInfo.filename}</p>
              </div>
              <div>
                <span className="text-slate-400">Duration:</span>
                <p className="font-medium text-white">{videoInfo.duration?.toFixed(2)}s</p>
              </div>
              <div>
                <span className="text-slate-400">Resolution:</span>
                <p className="font-medium text-white">{videoInfo.width} × {videoInfo.height}</p>
              </div>
              <div>
                <span className="text-slate-400">FPS:</span>
                <p className="font-medium text-white">{videoInfo.fps}</p>
              </div>
              <div>
                <span className="text-slate-400">Total Frames:</span>
                <p className="font-medium text-white">{videoInfo.total_frames}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setVideoInfo(null)}
              className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
            >
              Upload Different Video
            </button>
            <button
              onClick={onNext}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Continue to Watermark Creation →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default VideoUpload;

