import React, { useState } from 'react';
import { LogoRequest, GeneratedLogo, GenerationStatus } from './types';
import { generateLogos } from './services/geminiService';
import LogoForm from './components/LogoForm';
import LogoGrid from './components/LogoGrid';
import LoadingView from './components/LoadingView';
import { Hexagon } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [results, setResults] = useState<GeneratedLogo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<LogoRequest | null>(null);

  const handleGenerate = async (request: LogoRequest) => {
    setLastRequest(request);
    setStatus('planning');
    setError(null);
    setResults([]);

    try {
      // Small delay to let the UI update to 'planning' before heavy lifting
      await new Promise(r => setTimeout(r, 100));
      
      setStatus('generating');
      const logos = await generateLogos(request);
      
      if (logos.length === 0) {
        throw new Error("No logos were generated. Please try again.");
      }
      
      setResults(logos);
      setStatus('complete');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Please check your API key or try again.");
      setStatus('error');
    }
  };

  const handleMakeMore = async () => {
    if (!lastRequest) return;
    
    // Switch to planning/generating state to show the loader again
    setStatus('planning');
    setError(null);
    
    try {
      await new Promise(r => setTimeout(r, 100));
      setStatus('generating');
      
      const newLogos = await generateLogos(lastRequest);
      
      if (newLogos.length === 0) {
        throw new Error("No new logos were generated. Please try again.");
      }
      
      // Append new logos to existing results
      setResults(prev => [...prev, ...newLogos]);
      setStatus('complete');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong generating more logos.");
      setStatus('error');
    }
  };

  const reset = () => {
    setStatus('idle');
    setResults([]);
    setError(null);
    setLastRequest(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] relative overflow-hidden selection:bg-brand-500/30">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-brand-600/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-indigo-600/10 rounded-full blur-[100px] animate-pulse-slow delay-1000"></div>
        <div className="absolute bottom-[10%] left-[20%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse-slow delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-3 cursor-pointer" onClick={reset}>
            <div className="bg-gradient-to-br from-brand-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-brand-500/20">
              <Hexagon className="w-6 h-6 text-white fill-white/20" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">BrandGenius</h1>
              <p className="text-xs text-brand-300 font-medium tracking-wide uppercase">AI Design Studio</p>
            </div>
          </div>
          {/* Optional: Add user profile or settings here */}
        </header>

        {/* Main Content */}
        <main className="flex-grow flex flex-col items-center justify-center">
          
          {status === 'idle' && (
            <div className="w-full flex flex-col items-center animate-fade-in-up">
              <div className="text-center mb-10 max-w-2xl">
                <h2 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-gray-400 mb-6 pb-2">
                  Design a world-class logo in seconds.
                </h2>
                <p className="text-lg text-gray-400 leading-relaxed">
                  Enter your company details and let our advanced AI architect a professional, unique brand identity tailored to your industry.
                </p>
              </div>
              <LogoForm onSubmit={handleGenerate} isGenerating={false} />
            </div>
          )}

          {(status === 'planning' || status === 'generating') && (
            <LoadingView />
          )}

          {status === 'complete' && (
            <LogoGrid logos={results} onReset={reset} onMakeMore={handleMakeMore} />
          )}

          {status === 'error' && (
            <div className="text-center max-w-md mx-auto p-8 bg-red-900/20 border border-red-500/30 rounded-2xl">
              <h3 className="text-xl font-bold text-red-400 mb-2">Generation Failed</h3>
              <p className="text-gray-400 mb-6">{error}</p>
              <button 
                onClick={reset}
                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

        </main>

        <footer className="mt-16 text-center text-gray-600 text-sm py-8 border-t border-white/5">
          <p>© {new Date().getFullYear()} BrandGenius AI. Powered by Google Gemini.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;