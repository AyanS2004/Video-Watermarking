import { useState } from 'react';
import { Upload, Wand2, Download, Shield, BarChart3 } from 'lucide-react';
import VideoUpload from './components/VideoUpload';
import WatermarkCreation from './components/WatermarkCreation';
import WatermarkEmbed from './components/WatermarkEmbed';
import WatermarkExtract from './components/WatermarkExtract';
import RobustnessTest from './components/RobustnessTest';
import Results from './components/Results';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [videoInfo, setVideoInfo] = useState(null);
  const [watermark, setWatermark] = useState(null);
  const [embeddingResult, setEmbeddingResult] = useState(null);
  const [extractionResult, setExtractionResult] = useState(null);
  const [robustnessResult, setRobustnessResult] = useState(null);

  const tabs = [
    { id: 'upload', name: 'Upload Video', icon: Upload },
    { id: 'watermark', name: 'Create Watermark', icon: Wand2 },
    { id: 'embed', name: 'Embed Watermark', icon: Download },
    { id: 'extract', name: 'Extract Watermark', icon: Shield },
    { id: 'robustness', name: 'Test Robustness', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
            Video Watermarking System
          </h1>
          <p className="text-blue-200 text-lg">
            Advanced DWT-DCT-SVD Hybrid Watermarking with Motion-Based Analysis
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50 scale-105'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-slate-700">
          {activeTab === 'upload' && (
            <VideoUpload 
              videoInfo={videoInfo} 
              setVideoInfo={setVideoInfo} 
              onNext={() => setActiveTab('watermark')}
            />
          )}
          
          {activeTab === 'watermark' && (
            <WatermarkCreation 
              watermark={watermark} 
              setWatermark={setWatermark}
              onNext={() => setActiveTab('embed')}
            />
          )}
          
          {activeTab === 'embed' && (
            <WatermarkEmbed 
              videoInfo={videoInfo}
              watermark={watermark}
              embeddingResult={embeddingResult}
              setEmbeddingResult={setEmbeddingResult}
              onNext={() => setActiveTab('extract')}
            />
          )}
          
          {activeTab === 'extract' && (
            <WatermarkExtract 
              embeddingResult={embeddingResult}
              videoInfo={videoInfo}
              watermark={watermark}
              extractionResult={extractionResult}
              setExtractionResult={setExtractionResult}
              onNext={() => setActiveTab('robustness')}
            />
          )}
          
          {activeTab === 'robustness' && (
            <RobustnessTest 
              embeddingResult={embeddingResult}
              videoInfo={videoInfo}
              watermark={watermark}
              robustnessResult={robustnessResult}
              setRobustnessResult={setRobustnessResult}
            />
          )}
        </div>

        {/* Results Section */}
        {(embeddingResult || extractionResult || robustnessResult) && (
          <Results 
            embeddingResult={embeddingResult}
            extractionResult={extractionResult}
            robustnessResult={robustnessResult}
            videoInfo={videoInfo}
          />
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-slate-400 text-sm">
          <p>Advanced Video Watermarking System | DWT-DCT-SVD Hybrid Approach</p>
          <p className="mt-2">Motion-Based Frame Selection for Optimal Robustness</p>
        </div>
      </div>
    </div>
  );
}

export default App;
