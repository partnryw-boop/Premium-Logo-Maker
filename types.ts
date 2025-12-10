export interface LogoRequest {
  companyName: string;
  industry: string;
  style: LogoStyle;
  colorPreference?: string;
  additionalDetails?: string;
  referenceImage?: string; // Base64 Data URI
}

export enum LogoStyle {
  MINIMALIST = 'Minimalist',
  ABSTRACT = 'Abstract',
  MASCOT = 'Mascot',
  TYPOGRAPHIC = 'Typographic',
  GEOMETRIC = 'Geometric',
  VINTAGE = 'Vintage',
  TECH = 'Tech/Futuristic'
}

export interface GeneratedLogo {
  id: string;
  imageUrl: string;
  svgContent: string;
  prompt: string;
  conceptName: string;
}

export type GenerationStatus = 'idle' | 'planning' | 'generating' | 'complete' | 'error';