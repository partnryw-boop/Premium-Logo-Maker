import React, { useState, useRef } from 'react';
import { LogoRequest, LogoStyle } from '../types';
import { Sparkles, ArrowRight, Wand2, Upload, X } from 'lucide-react';

interface LogoFormProps {
  onSubmit: (data: LogoRequest) => void;
  isGenerating: boolean;
}

const LogoForm: React.FC<LogoFormProps> = ({ onSubmit, isGenerating }) => {
  const [formData, setFormData] = useState<LogoRequest>({
    companyName: '',
    industry: '',
    style: LogoStyle.MINIMALIST,
    colorPreference: '',
    additionalDetails: '',
    referenceImage: undefined
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, referenceImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearFile = () => {
    setFormData(prev => ({ ...prev, referenceImage: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName || !formData.industry) return;
    onSubmit(formData);
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-dark-800/50 backdrop-blur-lg border border-white/10 rounded-2xl p-8 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-brand-600/20 rounded-lg">
          <Wand2 className="w-6 h-6 text-brand-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Create Your Brand Identity</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Company Name</label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="e.g. Acme Corp"
              className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Industry / Category</label>
            <input
              type="text"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              placeholder="e.g. Technology, Bakery, Finance"
              className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Visual Style</label>
            <div className="relative">
              <select
                name="style"
                value={formData.style}
                onChange={handleChange}
                className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all cursor-pointer"
              >
                {Object.values(LogoStyle).map((style) => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Color Preference (Optional)</label>
            <input
              type="text"
              name="colorPreference"
              value={formData.colorPreference}
              onChange={handleChange}
              placeholder="e.g. Blue and Gold, Vibrant"
              className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Reference Logo (Optional)</label>
          <div className="relative">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf,.svg"
              className="hidden"
            />
            {!formData.referenceImage ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-dark-900 border border-dashed border-white/20 rounded-lg px-4 py-6 text-gray-400 hover:text-white hover:border-brand-500 hover:bg-dark-800/80 transition-all flex flex-col items-center gap-2 group"
              >
                <div className="p-2 rounded-full bg-dark-800 group-hover:bg-dark-700 transition-colors">
                  <Upload className="w-5 h-5 text-gray-500 group-hover:text-brand-400" />
                </div>
                <span className="text-sm">Click to upload a reference image (JPG, PNG, SVG)</span>
              </button>
            ) : (
              <div className="w-full bg-dark-900 border border-white/10 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-dark-800 flex items-center justify-center overflow-hidden border border-white/5">
                    <img src={formData.referenceImage} alt="Reference" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-sm text-gray-300 truncate max-w-[200px]">Reference Image Uploaded</span>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  className="p-2 hover:bg-red-500/20 rounded-lg text-gray-500 hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Additional Details (Optional)</label>
          <textarea
            name="additionalDetails"
            value={formData.additionalDetails}
            onChange={handleChange}
            placeholder="Describe any specific symbols, feelings, or vibes you want to capture..."
            className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all h-24 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className={`
            w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300
            ${isGenerating 
              ? 'bg-gray-700 cursor-not-allowed text-gray-400' 
              : 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-lg hover:shadow-brand-500/25 active:scale-[0.98]'
            }
          `}
        >
          {isGenerating ? (
            <>
              <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              Generating Concepts...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Logos
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default LogoForm;