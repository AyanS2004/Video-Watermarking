import { useState } from 'react';
import { Shield, Loader, AlertCircle } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

function WatermarkExtract({ embeddingResult, videoInfo, watermark, extractionResult, setExtractionResult, onNext }) {
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState(null);

  const handleExtract = async () => {
    if (!embeddingResult || !watermark) {
      setError('Please embed a watermark first');
      return;
    }

    setExtracting(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/watermark/extract`,
        {
          watermarked_video: embeddingResult.watermarked_video,
          original_video: videoInfo?.filepath,
          watermark_shape: watermark.shape,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      setExtractionResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to extract watermark');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Shield className="mx-auto h-16 w-16 text-cyan-400 mb-4" />
        <h2 className="text-3xl font-bold text-white mb-2">Extract Watermark</h2>
        <p className="text-slate-300">
          Extract and verify the embedded watermark from the video
        </p>
      </div>

      {!extractionResult ? (
        <div className="space-y-6 mt-8">
          {/* Info */}
          <div className="bg-cyan-900/30 border border-cyan-500 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-cyan-400 flex-shrink-0" size={20} />
            <div className="text-sm text-cyan-200">
              <p className="font-semibold mb-1">Non-Blind Extraction</p>
              <p>
                The system will extract the watermark using the original video as reference for
                improved accuracy. The watermark will be extracted from all frames that were
                watermarked during embedding.
              </p>
            </div>
          </div>

          {/* Extraction Info */}
          {embeddingResult && (
            <div className="bg-slate-700/50 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Extraction Information</h3>
              
              <div className="space-y-3 text-slate-300">
                <div className="flex justify-between">
                  <span>Watermarked Video:</span>
                  <span className="font-medium text-white">{embeddingResult.watermarked_video}</span>
                </div>
                <div className="flex justify-between">
                  <span>Frames to Extract From:</span>
                  <span className="font-medium text-white">
                    {embeddingResult.embedding_report.watermarked_frames}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Extraction Method:</span>
                  <span className="font-medium text-white">
                    {videoInfo ? 'Non-Blind (with original)' : 'Blind (without original)'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleExtract}
            disabled={extracting || !embeddingResult}
            className="w-full px-6 py-4 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
          >
            {extracting ? (
              <>
                <Loader className="animate-spin" size={24} />
                Extracting watermark...
              </>
            ) : (
              <>
                <Shield size={24} />
                Extract Watermark from Video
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
              <p className="font-semibold mb-1">Watermark Successfully Extracted!</p>
              <p>
                The watermark has been extracted from {extractionResult.extraction_report.extracted_frames} frames
                with an average confidence of {(extractionResult.extraction_report.average_confidence * 100).toFixed(2)}%.
              </p>
            </div>
          </div>

          {/* Comparison */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Watermark Comparison</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Original Watermark */}
              <div>
                <h4 className="text-lg font-semibold text-slate-300 mb-3 text-center">Original Watermark</h4>
                <div className="flex justify-center bg-slate-800/50 rounded-lg p-4">
                  <img
                    src={watermark.image}
                    alt="Original Watermark"
                    className="border-4 border-slate-600 rounded-lg max-w-full"
                    style={{ imageRendering: 'pixelated', maxHeight: '200px' }}
                  />
                </div>
              </div>

              {/* Extracted Watermark */}
              <div>
                <h4 className="text-lg font-semibold text-slate-300 mb-3 text-center">Extracted Watermark</h4>
                <div className="flex justify-center bg-slate-800/50 rounded-lg p-4">
                  <img
                    src={extractionResult.extracted_watermark}
                    alt="Extracted Watermark"
                    className="border-4 border-cyan-600 rounded-lg max-w-full"
                    style={{ imageRendering: 'pixelated', maxHeight: '200px' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Extraction Statistics */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Extraction Statistics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Frames Analyzed</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {extractionResult.extraction_report.extracted_frames}
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Avg Confidence</p>
                <p className="text-2xl font-bold text-cyan-400 mt-1">
                  {(extractionResult.extraction_report.average_confidence * 100).toFixed(2)}%
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Method</p>
                <p className="text-lg font-bold text-purple-400 mt-1">
                  {extractionResult.extraction_report.extraction_method}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setExtractionResult(null)}
              className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
            >
              Extract Again
            </button>
            <button
              onClick={onNext}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Continue to Robustness Testing →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default WatermarkExtract;

