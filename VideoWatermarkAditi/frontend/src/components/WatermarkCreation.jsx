import { useState } from 'react';
import { Wand2, Download, Loader } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

function WatermarkCreation({ watermark, setWatermark, onNext }) {
  const [creating, setCreating] = useState(false);
  const [size, setSize] = useState({ width: 64, height: 64 });
  const [error, setError] = useState(null);

  const handleCreateSample = async () => {
    setCreating(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/watermark/create-sample`, {
        size: [size.width, size.height],
      });

      setWatermark({
        image: response.data.watermark,
        shape: response.data.shape,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create watermark');
    } finally {
      setCreating(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas to convert to grayscale
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Convert to grayscale
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          data[i] = avg;
          data[i + 1] = avg;
          data[i + 2] = avg;
        }
        
        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL();
        
        setWatermark({
          image: dataUrl,
          shape: [img.height, img.width],
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Wand2 className="mx-auto h-16 w-16 text-purple-400 mb-4" />
        <h2 className="text-3xl font-bold text-white mb-2">Create Watermark</h2>
        <p className="text-slate-300">
          Create a sample watermark or upload your own image
        </p>
      </div>

      {!watermark ? (
        <div className="space-y-6 mt-8">
          {/* Create Sample Watermark */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Create Sample Watermark</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Width (pixels)
                </label>
                <input
                  type="number"
                  value={size.width}
                  onChange={(e) => setSize({ ...size, width: parseInt(e.target.value) || 64 })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="32"
                  max="256"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Height (pixels)
                </label>
                <input
                  type="number"
                  value={size.height}
                  onChange={(e) => setSize({ ...size, height: parseInt(e.target.value) || 64 })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="32"
                  max="256"
                />
              </div>
            </div>

            <button
              onClick={handleCreateSample}
              disabled={creating}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {creating ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  Creating...
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  Create Sample Watermark
                </>
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-800 text-slate-400">OR</span>
            </div>
          </div>

          {/* Upload Custom Watermark */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Upload Custom Watermark</h3>
            
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-slate-700/30 border-slate-600 hover:bg-slate-700/50 hover:border-purple-500 transition-all duration-200">
              <div className="flex flex-col items-center justify-center">
                <Download className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm text-slate-300">
                  <span className="font-semibold">Click to upload</span> watermark image
                </p>
                <p className="text-xs text-slate-400">PNG, JPG (Recommended: 64x64)</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {error && (
            <div className="p-4 bg-red-900/30 border border-red-500 rounded-lg text-red-300">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Watermark Preview</h3>
            
            <div className="flex justify-center mb-4">
              <img
                src={watermark.image}
                alt="Watermark"
                className="border-4 border-slate-600 rounded-lg max-w-xs"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>

            <div className="text-center text-slate-300">
              <p>
                Dimensions: <span className="font-semibold text-white">{watermark.shape[1]} × {watermark.shape[0]}</span>
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setWatermark(null)}
              className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
            >
              Create Different Watermark
            </button>
            <button
              onClick={onNext}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Continue to Embedding →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default WatermarkCreation;

