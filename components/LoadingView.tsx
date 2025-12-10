import React, { useEffect, useState } from 'react';
import { Loader2, BrainCircuit, Palette, Image as ImageIcon } from 'lucide-react';

const steps = [
  { icon: BrainCircuit, text: "Analyzing brand identity..." },
  { icon: Palette, text: "Brainstorming color palettes..." },
  { icon: ImageIcon, text: "Rendering high-fidelity vectors..." },
];

const LoadingView: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-lg mx-auto text-center space-y-8 py-12">
      <div className="relative w-32 h-32 mx-auto">
        <div className="absolute inset-0 border-4 border-brand-500/30 rounded-full animate-ping"></div>
        <div className="absolute inset-0 border-4 border-t-brand-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-brand-500 animate-pulse" />
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-white">Crafting Your Logo</h3>
        <div className="flex flex-col gap-3 items-center">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === activeStep;
            const isPast = index < activeStep; // In a real precise progress this would logic differently, but for looping animation we just highlight active
            
            return (
              <div 
                key={index} 
                className={`flex items-center gap-3 transition-all duration-500 ${isActive ? 'opacity-100 scale-105' : 'opacity-40 scale-100'}`}
              >
                <div className={`p-2 rounded-full ${isActive ? 'bg-brand-500/20 text-brand-400' : 'bg-gray-800 text-gray-500'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-sm font-medium ${isActive ? 'text-brand-100' : 'text-gray-500'}`}>
                  {step.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LoadingView;
