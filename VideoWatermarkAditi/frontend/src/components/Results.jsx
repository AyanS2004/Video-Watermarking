import { FileText, Download } from 'lucide-react';

function Results({ embeddingResult, extractionResult, robustnessResult, videoInfo }) {
  const generateReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      video_info: videoInfo,
      embedding: embeddingResult?.embedding_report,
      extraction: extractionResult?.extraction_report,
      robustness: robustnessResult?.robustness_metrics,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `watermark_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!embeddingResult && !extractionResult && !robustnessResult) {
    return null;
  }

  return (
    <div className="mt-8 bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-slate-700">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="text-blue-400" size={32} />
          <h2 className="text-3xl font-bold text-white">Summary Report</h2>
        </div>
        <button
          onClick={generateReport}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download size={18} />
          Download Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Embedding Summary */}
        {embeddingResult && (
          <div className="bg-slate-700/50 rounded-lg p-6 border-l-4 border-green-500">
            <h3 className="text-lg font-semibold text-white mb-3">Embedding</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-medium text-green-400">Success</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Frames Watermarked:</span>
                <span className="font-medium text-white">
                  {embeddingResult.embedding_report.watermarked_frames}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Coverage:</span>
                <span className="font-medium text-white">
                  {((embeddingResult.embedding_report.watermarked_frames / embeddingResult.embedding_report.total_frames) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Extraction Summary */}
        {extractionResult && (
          <div className="bg-slate-700/50 rounded-lg p-6 border-l-4 border-cyan-500">
            <h3 className="text-lg font-semibold text-white mb-3">Extraction</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-medium text-cyan-400">Success</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Frames Analyzed:</span>
                <span className="font-medium text-white">
                  {extractionResult.extraction_report.extracted_frames}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Confidence:</span>
                <span className="font-medium text-white">
                  {(extractionResult.extraction_report.average_confidence * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Robustness Summary */}
        {robustnessResult && (
          <div className="bg-slate-700/50 rounded-lg p-6 border-l-4 border-orange-500">
            <h3 className="text-lg font-semibold text-white mb-3">Robustness</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Tests Run:</span>
                <span className="font-medium text-white">
                  {Object.keys(robustnessResult.robustness_metrics).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Avg Score:</span>
                <span className="font-medium text-orange-400">
                  {(Object.values(robustnessResult.robustness_metrics)
                    .reduce((sum, m) => sum + m.robustness_score, 0) / 
                    Object.keys(robustnessResult.robustness_metrics).length * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-medium text-green-400">Complete</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Key Findings */}
      {robustnessResult && (
        <div className="mt-6 bg-slate-700/50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Key Findings</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-400 mb-1">Most Robust Against:</p>
              <p className="font-semibold text-green-400 text-lg">
                {Object.keys(robustnessResult.robustness_metrics).reduce((a, b) => 
                  robustnessResult.robustness_metrics[a].robustness_score > 
                  robustnessResult.robustness_metrics[b].robustness_score ? a : b
                ).replace('_', ' ').toUpperCase()}
              </p>
              <p className="text-slate-400 text-xs mt-1">
                Score: {(Math.max(...Object.values(robustnessResult.robustness_metrics)
                  .map(m => m.robustness_score)) * 100).toFixed(2)}%
              </p>
            </div>
            
            <div>
              <p className="text-slate-400 mb-1">Most Vulnerable To:</p>
              <p className="font-semibold text-red-400 text-lg">
                {Object.keys(robustnessResult.robustness_metrics).reduce((a, b) => 
                  robustnessResult.robustness_metrics[a].robustness_score < 
                  robustnessResult.robustness_metrics[b].robustness_score ? a : b
                ).replace('_', ' ').toUpperCase()}
              </p>
              <p className="text-slate-400 text-xs mt-1">
                Score: {(Math.min(...Object.values(robustnessResult.robustness_metrics)
                  .map(m => m.robustness_score)) * 100).toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Technical Details */}
      <div className="mt-6 bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-300 mb-2">Technical Implementation</h4>
        <p className="text-xs text-blue-200 leading-relaxed">
          This watermarking system employs a hybrid DWT-DCT-SVD approach with intelligent
          motion-based frame selection. The watermark is embedded in the frequency domain
          using 2-level Discrete Wavelet Transform, followed by Discrete Cosine Transform
          and Singular Value Decomposition, ensuring optimal robustness while maintaining
          perceptual quality.
        </p>
      </div>
    </div>
  );
}

export default Results;

