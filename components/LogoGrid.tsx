import React from 'react';
import { GeneratedLogo } from '../types';
import { Download, RefreshCw, Maximize2, FileCode, FileImage, Sparkles } from 'lucide-react';

interface LogoGridProps {
  logos: GeneratedLogo[];
  onReset: () => void;
  onMakeMore: () => void;
}

const LogoGrid: React.FC<LogoGridProps> = ({ logos, onReset, onMakeMore }) => {
  if (logos.length === 0) return null;

  const downloadSVG = (logo: GeneratedLogo) => {
    const blob = new Blob([logo.svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${logo.conceptName.replace(/\s+/g, '-').toLowerCase()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadPNG = (logo: GeneratedLogo) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    // Set high resolution for the PNG export (2048x2048)
    const size = 2048;
    canvas.width = size;
    canvas.height = size;

    img.onload = () => {
      if (ctx) {
        // Draw white background for PNG (optional, but safer for logos)
        // Or keep transparent if preferred. Let's keep transparent for versatility.
        // ctx.fillStyle = 'white';
        // ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${logo.conceptName.replace(/\s+/g, '-').toLowerCase()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    };
    
    img.src = logo.imageUrl;
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">Generated Concepts</h3>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-800 hover:bg-dark-700 text-gray-300 hover:text-white transition-colors border border-white/10"
        >
          <RefreshCw className="w-4 h-4" />
          Create New
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {logos.map((logo, index) => (
          <div 
            key={logo.id}
            className="group relative bg-white rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-brand-500/20"
          >
            {/* Image Container */}
            <div className="relative aspect-square w-full bg-[#f8fafc] p-8 flex items-center justify-center pattern-grid-lg">
               <img 
                 src={logo.imageUrl} 
                 alt={logo.conceptName}
                 className="w-full h-full object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
               />
            </div>

            {/* Action Bar - Always visible on desktop for easier access, or hover style */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
               <button 
                 onClick={() => window.open(logo.imageUrl, '_blank')}
                 className="p-2 bg-white/90 backdrop-blur text-gray-700 rounded-lg shadow-sm hover:bg-brand-500 hover:text-white transition-colors"
                 title="View Full Size"
               >
                 <Maximize2 className="w-5 h-5" />
               </button>
            </div>

            {/* Content & Actions */}
            <div className="p-5 bg-dark-800 border-t border-dark-700">
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-brand-500/20 text-brand-300 border border-brand-500/30">
                    Concept {index + 1}
                  </span>
                </div>
                <h4 className="text-lg font-semibold text-white mb-1">{logo.conceptName}</h4>
                <p className="text-xs text-gray-500 line-clamp-2">{logo.prompt}</p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => downloadPNG(logo)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-dark-700 hover:bg-dark-600 text-white rounded-lg text-sm font-medium transition-colors border border-white/5"
                >
                  <FileImage className="w-4 h-4 text-brand-400" />
                  PNG
                </button>
                <button 
                  onClick={() => downloadSVG(logo)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-dark-700 hover:bg-dark-600 text-white rounded-lg text-sm font-medium transition-colors border border-white/5"
                >
                  <FileCode className="w-4 h-4 text-indigo-400" />
                  SVG
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center pt-4">
        <button 
          onClick={onMakeMore}
          className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-brand-500/25 transition-all transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <Sparkles className="w-5 h-5 group-hover:animate-pulse" />
          Make More Logos
        </button>
      </div>
    </div>
  );
};

export default LogoGrid;