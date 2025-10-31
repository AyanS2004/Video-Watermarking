import { useState } from 'react';
import { BarChart3, Loader, AlertCircle, Shield } from 'lucide-react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const API_BASE_URL = 'http://localhost:5000/api';

function RobustnessTest({ embeddingResult, videoInfo, watermark, robustnessResult, setRobustnessResult }) {
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState(null);

  const handleTest = async () => {
    if (!embeddingResult || !watermark) {
      setError('Please embed a watermark first');
      return;
    }

    setTesting(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/watermark/test-robustness`,
        {
          watermarked_video: embeddingResult.watermarked_video,
          original_video: videoInfo?.filepath,
          original_watermark: watermark.image,
          watermark_shape: watermark.shape,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      setRobustnessResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to test robustness');
    } finally {
      setTesting(false);
    }
  };

  const prepareRobustnessData = () => {
    if (!robustnessResult?.robustness_metrics) return [];
    
    const metrics = robustnessResult.robustness_metrics;
    return Object.keys(metrics).map(attack => ({
      attack: attack.replace('_', ' ').toUpperCase(),
      'Robustness Score': (metrics[attack].robustness_score * 100).toFixed(2),
      'Correlation': (metrics[attack].correlation * 100).toFixed(2),
      'NCC': (metrics[attack].ncc * 100).toFixed(2),
    }));
  };

  const prepareBERData = () => {
    if (!robustnessResult?.robustness_metrics) return [];
    
    const metrics = robustnessResult.robustness_metrics;
    return Object.keys(metrics).map(attack => ({
      attack: attack.replace('_', ' ').toUpperCase(),
      'BER (%)': (metrics[attack].ber * 100).toFixed(2),
    }));
  };

  const prepareRadarData = () => {
    if (!robustnessResult?.robustness_metrics) return [];
    
    const metrics = robustnessResult.robustness_metrics;
    return Object.keys(metrics).map(attack => ({
      attack: attack.replace('_', ' ').toUpperCase(),
      score: (metrics[attack].robustness_score * 100).toFixed(2),
    }));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return { text: 'Excellent', color: 'bg-green-600' };
    if (score >= 60) return { text: 'Good', color: 'bg-yellow-600' };
    if (score >= 40) return { text: 'Fair', color: 'bg-orange-600' };
    return { text: 'Poor', color: 'bg-red-600' };
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <BarChart3 className="mx-auto h-16 w-16 text-orange-400 mb-4" />
        <h2 className="text-3xl font-bold text-white mb-2">Test Robustness</h2>
        <p className="text-slate-300">
          Evaluate watermark resilience against various attacks
        </p>
      </div>

      {!robustnessResult ? (
        <div className="space-y-6 mt-8">
          {/* Attack Types Info */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Attack Types</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <Shield className="text-blue-400 mb-2" size={24} />
                <h4 className="font-semibold text-white mb-1">No Attack</h4>
                <p className="text-sm text-slate-300">Baseline extraction from unmodified video</p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4">
                <Shield className="text-purple-400 mb-2" size={24} />
                <h4 className="font-semibold text-white mb-1">Compression</h4>
                <p className="text-sm text-slate-300">Quality reduction using H.264 codec</p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4">
                <Shield className="text-green-400 mb-2" size={24} />
                <h4 className="font-semibold text-white mb-1">Scaling</h4>
                <p className="text-sm text-slate-300">Resolution change (downscaling)</p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4">
                <Shield className="text-yellow-400 mb-2" size={24} />
                <h4 className="font-semibold text-white mb-1">Noise Addition</h4>
                <p className="text-sm text-slate-300">Gaussian noise injection</p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4">
                <Shield className="text-orange-400 mb-2" size={24} />
                <h4 className="font-semibold text-white mb-1">Rotation</h4>
                <p className="text-sm text-slate-300">Geometric transformation (5° rotation)</p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4">
                <Shield className="text-red-400 mb-2" size={24} />
                <h4 className="font-semibold text-white mb-1">Frame Rate Change</h4>
                <p className="text-sm text-slate-300">Temporal manipulation (FPS reduction)</p>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="bg-orange-900/30 border border-orange-500 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-orange-400 flex-shrink-0" size={20} />
            <div className="text-sm text-orange-200">
              <p className="font-semibold mb-1">Comprehensive Robustness Testing</p>
              <p>
                The system will apply various attacks to the watermarked video and attempt to
                extract the watermark from each attacked version. This process may take several
                minutes depending on the video length.
              </p>
            </div>
          </div>

          <button
            onClick={handleTest}
            disabled={testing || !embeddingResult}
            className="w-full px-6 py-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
          >
            {testing ? (
              <>
                <Loader className="animate-spin" size={24} />
                Running robustness tests... This will take a few minutes
              </>
            ) : (
              <>
                <BarChart3 size={24} />
                Start Robustness Testing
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
              <p className="font-semibold mb-1">Robustness Testing Complete!</p>
              <p>
                The watermark has been tested against multiple attack types. View the detailed
                results and metrics below.
              </p>
            </div>
          </div>

          {/* Overall Statistics */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Overall Performance</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(() => {
                const metrics = robustnessResult.robustness_metrics;
                const scores = Object.values(metrics).map(m => m.robustness_score);
                const avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length * 100);
                const badge = getScoreBadge(avgScore);
                
                return (
                  <>
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <p className="text-slate-400 text-sm">Tests Run</p>
                      <p className="text-2xl font-bold text-white mt-1">
                        {Object.keys(metrics).length}
                      </p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <p className="text-slate-400 text-sm">Avg Score</p>
                      <p className={`text-2xl font-bold mt-1 ${getScoreColor(avgScore)}`}>
                        {avgScore.toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <p className="text-slate-400 text-sm">Best Attack</p>
                      <p className="text-lg font-bold text-green-400 mt-1">
                        {Object.keys(metrics).reduce((a, b) => 
                          metrics[a].robustness_score > metrics[b].robustness_score ? a : b
                        ).replace('_', ' ').toUpperCase()}
                      </p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <p className="text-slate-400 text-sm">Rating</p>
                      <span className={`inline-block ${badge.color} text-white text-xs font-bold px-3 py-1 rounded-full mt-1`}>
                        {badge.text}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Robustness Score Chart */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Robustness Scores by Attack Type</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prepareRobustnessData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis 
                    dataKey="attack" 
                    stroke="#94a3b8"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis 
                    stroke="#94a3b8"
                    label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                    labelStyle={{ color: '#e2e8f0' }}
                  />
                  <Legend />
                  <Bar dataKey="Robustness Score" fill="#3b82f6" />
                  <Bar dataKey="Correlation" fill="#10b981" />
                  <Bar dataKey="NCC" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* BER Chart */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Bit Error Rate (BER) by Attack</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prepareBERData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis 
                    dataKey="attack" 
                    stroke="#94a3b8"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis 
                    stroke="#94a3b8"
                    label={{ value: 'BER (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                    labelStyle={{ color: '#e2e8f0' }}
                  />
                  <Legend />
                  <Bar dataKey="BER (%)" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">
              Lower BER indicates better watermark preservation
            </p>
          </div>

          {/* Detailed Metrics Table */}
          <div className="bg-slate-700/50 rounded-lg p-6 overflow-x-auto">
            <h3 className="text-xl font-semibold text-white mb-4">Detailed Metrics</h3>
            
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase bg-slate-800 text-slate-300">
                <tr>
                  <th className="px-4 py-3">Attack Type</th>
                  <th className="px-4 py-3">Robustness</th>
                  <th className="px-4 py-3">Correlation</th>
                  <th className="px-4 py-3">BER</th>
                  <th className="px-4 py-3">NCC</th>
                  <th className="px-4 py-3">PSNR</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(robustnessResult.robustness_metrics).map(([attack, metrics]) => (
                  <tr key={attack} className="border-b border-slate-700 hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-medium text-white">
                      {attack.replace('_', ' ').toUpperCase()}
                    </td>
                    <td className={`px-4 py-3 font-bold ${getScoreColor(metrics.robustness_score * 100)}`}>
                      {(metrics.robustness_score * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {metrics.correlation.toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {(metrics.ber * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {metrics.ncc.toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {metrics.psnr === Infinity ? '∞' : metrics.psnr.toFixed(2)} dB
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Extracted Watermarks Comparison */}
          <div className="bg-slate-700/50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Extracted Watermarks from Each Attack</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Object.entries(robustnessResult.extracted_watermarks).map(([attack, image]) => (
                <div key={attack} className="bg-slate-800/50 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-slate-300 mb-2 text-center">
                    {attack.replace('_', ' ').toUpperCase()}
                  </h4>
                  <img
                    src={image}
                    alt={`Extracted from ${attack}`}
                    className="border-2 border-slate-600 rounded-lg w-full"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <p className={`text-xs text-center mt-2 font-semibold ${getScoreColor(robustnessResult.robustness_metrics[attack].robustness_score * 100)}`}>
                    {(robustnessResult.robustness_metrics[attack].robustness_score * 100).toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setRobustnessResult(null)}
            className="w-full px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Run Tests Again
          </button>
        </div>
      )}
    </div>
  );
}

export default RobustnessTest;

