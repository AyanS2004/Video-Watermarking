import { useState } from 'react';
import { Download, Loader, AlertCircle, Play } from 'lucide-react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

const API_BASE_URL = 'http://localhost:5000/api';

function WatermarkEmbed({ videoInfo, watermark, embeddingResult, setEmbeddingResult, onNext }) {
  const [embedding, setEmbedding] = useState(false);
  const [error, setError] = useState(null);
  const [parameters, setParameters] = useState({
    alpha: 0.1,
    motion_threshold: 30.0,
    frame_skip: 5,
  });

  const handleEmbed = async () => {
    if (!videoInfo || !watermark) {
      setError('Please upload a video and create a watermark first');
      return;
    }

    setEmbedding(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('video_path', videoInfo.filepath);
      formData.append('watermark', watermark.image);
      formData.append('alpha', parameters.alpha);
      formData.append('motion_threshold', parameters.motion_threshold);
      formData.append('frame_skip', parameters.frame_skip);

      const response = await axios.post(`${API_BASE_URL}/watermark/embed`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setEmbeddingResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to embed watermark');
    } finally {
      setEmbedding(false);
    }
  };

  const prepareMotionData = () => {
    if (!embeddingResult?.embedding_report?.motion_scores) return [];
    
    return embeddingResult.embedding_report.motion_scores.map((score, index) => ({
      frame: index * parameters.frame_skip,
      motion: score,
      isWatermarked: embeddingResult.embedding_report.watermark_positions?.includes(index * parameters.frame_skip),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Download className="mx-auto h-16 w-16 text-green-400 mb-4" />
        <h2 className="text-3xl font-bold text-white mb-2">Embed Watermark</h2>
        <p className="text-slate-300">
          Configure parameters and embed watermark into your video
        </p>
      </div>

      {!embeddingResult ? (
        <div className="space-y-6 mt-8">
          {/* Parameters */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Embedding Parameters</h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">
                    Embedding Strength (Alpha)
                  </label>
                  <span className="text-sm text-blue-400 font-semibold">{parameters.alpha}</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.2"
                  step="0.01"
                  value={parameters.alpha}
                  onChange={(e) => setParameters({ ...parameters, alpha: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Higher values = stronger watermark but more visible
                </p>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">
                    Motion Threshold
                  </label>
                  <span className="text-sm text-blue-400 font-semibold">{parameters.motion_threshold}</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="50"
                  step="1"
                  value={parameters.motion_threshold}
                  onChange={(e) => setParameters({ ...parameters, motion_threshold: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Threshold for motion detection (lower = more sensitive)
                </p>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">
                    Frame Skip
                  </label>
                  <span className="text-sm text-blue-400 font-semibold">{parameters.frame_skip}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={parameters.frame_skip}
                  onChange={(e) => setParameters({ ...parameters, frame_skip: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Number of frames to skip during analysis (higher = faster)
                </p>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-900/30 border border-blue-500 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-blue-400 flex-shrink-0" size={20} />
            <div className="text-sm text-blue-200">
              <p className="font-semibold mb-1">About DWT-DCT-SVD Watermarking</p>
              <p>
                This system uses a hybrid approach combining Discrete Wavelet Transform (DWT),
                Discrete Cosine Transform (DCT), and Singular Value Decomposition (SVD) for
                robust watermark embedding with motion-based frame selection.
              </p>
            </div>
          </div>

          <button
            onClick={handleEmbed}
            disabled={embedding || !videoInfo || !watermark}
            className="w-full px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
          >
            {embedding ? (
              <>
                <Loader className="animate-spin" size={24} />
                Embedding watermark... This may take a few minutes
              </>
            ) : (
              <>
                <Download size={24} />
                Embed Watermark into Video
              </>
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-900/30 border border-red-500 rounded-lg text-red-300">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Success Message */}
          <div className="bg-green-900/30 border border-green-500 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-green-400 flex-shrink-0" size={20} />
            <div className="text-sm text-green-200">
              <p className="font-semibold mb-1">Watermark Successfully Embedded!</p>
              <p>
                The watermark has been embedded into {embeddingResult.embedding_report.watermarked_frames} frames
                out of {embeddingResult.embedding_report.total_frames} total frames using motion-based selection.
              </p>
            </div>
          </div>

          {/* Embedding Statistics */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Embedding Statistics</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Total Frames</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {embeddingResult.embedding_report.total_frames}
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Watermarked</p>
                <p className="text-2xl font-bold text-green-400 mt-1">
                  {embeddingResult.embedding_report.watermarked_frames}
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Coverage</p>
                <p className="text-2xl font-bold text-blue-400 mt-1">
                  {((embeddingResult.embedding_report.watermarked_frames / embeddingResult.embedding_report.total_frames) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Avg Motion</p>
                <p className="text-2xl font-bold text-purple-400 mt-1">
                  {embeddingResult.embedding_report.motion_analysis.average_motion_score.toFixed(3)}
                </p>
              </div>
            </div>
          </div>

          {/* Motion Analysis Chart */}
          {embeddingResult.embedding_report.motion_scores?.length > 0 && (
            <div className="bg-slate-700/50 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Motion-Based Frame Selection</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={prepareMotionData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis 
                      dataKey="frame" 
                      stroke="#94a3b8"
                      label={{ value: 'Frame Index', position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
                    />
                    <YAxis 
                      stroke="#94a3b8"
                      label={{ value: 'Motion Score', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                      labelStyle={{ color: '#e2e8f0' }}
                    />
                    <Legend />
                    <ReferenceLine y={0.3} stroke="#10b981" strokeDasharray="3 3" label="Min" />
                    <ReferenceLine y={0.7} stroke="#10b981" strokeDasharray="3 3" label="Max" />
                    <Line 
                      type="monotone" 
                      dataKey="motion" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={(props) => {
                        const { cx, cy, payload } = props;
                        if (payload.isWatermarked) {
                          return <circle cx={cx} cy={cy} r={4} fill="#ef4444" />;
                        }
                        return null;
                      }}
                      name="Motion Score"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-slate-400 mt-2 text-center">
                Red dots indicate frames where watermark was embedded
              </p>
            </div>
          )}

          {/* Video Player */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Watermarked Video</h3>
            <div className="bg-black rounded-lg overflow-hidden">
              <video 
                controls 
                className="w-full max-h-96"
                src={`${API_BASE_URL.replace('/api', '')}/api/video/${embeddingResult.watermarked_video}`}
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <a
              href={`${API_BASE_URL.replace('/api', '')}/api/download/${embeddingResult.watermarked_video}`}
              download
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download size={18} />
              Download Watermarked Video
            </a>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setEmbeddingResult(null)}
              className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
            >
              Embed Again
            </button>
            <button
              onClick={onNext}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Continue to Extraction →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default WatermarkEmbed;

