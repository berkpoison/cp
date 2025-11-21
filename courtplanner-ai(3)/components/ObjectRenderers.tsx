import React from 'react';
import { PIXELS_PER_METER } from '../constants.ts';

interface RendererProps {
  width: number; // meters
  length: number; // meters
  isSelected: boolean;
  color?: string;
}

// Visual helper for scale conversion
const m2px = (meters: number) => meters * PIXELS_PER_METER;

export const TennisCourtRenderer: React.FC<RendererProps> = ({ width, length, isSelected, color }) => {
  // Standard Tennis Markings
  // Total Width: 10.97m
  // Total Length: 23.77m
  // Singles Width: 8.23m (1.37m alleys)
  // Service Line from Net: 6.4m
  
  const wPx = m2px(width);
  const lPx = m2px(length);
  
  const alleyWidth = m2px(1.37);
  const serviceLineDist = m2px(6.4);
  const halfL = lPx / 2;
  // const halfW = wPx / 2;

  return (
    <div 
      style={{ width: wPx, height: lPx, backgroundColor: color || '#3b82f6' }} 
      className={`relative box-border transition-shadow ${isSelected ? 'shadow-[0_0_0_4px_rgba(59,130,246,0.5)]' : 'shadow-md'}`}
    >
      {/* Outer Boundary Lines */}
      <div className="absolute inset-0 border-2 border-white opacity-90"></div>

      {/* Net */}
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white opacity-50 transform -translate-y-1/2 z-10">
        <div className="absolute -left-1 -right-1 top-1/2 h-1 bg-black rounded-full transform -translate-y-1/2 opacity-20"></div>
      </div>

      {/* Singles Lines (Alleys) */}
      <div className="absolute top-0 bottom-0 border-l-2 border-white opacity-80" style={{ left: alleyWidth }}></div>
      <div className="absolute top-0 bottom-0 border-r-2 border-white opacity-80" style={{ right: alleyWidth }}></div>

      {/* Service Lines (Horizontal) */}
      <div className="absolute left-0 right-0 border-t-2 border-white opacity-80" style={{ top: halfL - serviceLineDist }}></div>
      <div className="absolute left-0 right-0 border-b-2 border-white opacity-80" style={{ bottom: halfL - serviceLineDist }}></div>

      {/* Center Service Line (Vertical) */}
      <div 
        className="absolute border-l-2 border-white opacity-80" 
        style={{ 
            top: halfL - serviceLineDist, 
            bottom: halfL - serviceLineDist, 
            left: '50%',
            transform: 'translateX(-50%)'
        }}
      ></div>

      {/* Center Mark (Base) */}
      <div className="absolute top-0 h-2 border-l-2 border-white left-1/2 -translate-x-1/2"></div>
      <div className="absolute bottom-0 h-2 border-l-2 border-white left-1/2 -translate-x-1/2"></div>
    </div>
  );
};

export const PadelCourtRenderer: React.FC<RendererProps> = ({ width, length, isSelected, color }) => {
  // Padel: 20x10
  // Walls are key visuals.
  const wPx = m2px(width);
  const lPx = m2px(length);
  const serviceDist = m2px(6.95); // Approx from net
  const halfL = lPx / 2;

  return (
    <div 
      style={{ width: wPx, height: lPx, backgroundColor: color || '#10b981' }} 
      className={`relative transition-shadow ${isSelected ? 'shadow-[0_0_0_4px_rgba(16,185,129,0.5)]' : 'shadow-md'}`}
    >
      {/* Glass Walls (Thick border) */}
      <div className="absolute inset-0 border-[3px] border-gray-300 bg-sky-200/20 backdrop-blur-[1px] z-20 pointer-events-none"></div>
      
      {/* Floor Lines */}
      <div className="absolute inset-0 border-2 border-white opacity-90 z-10"></div>

       {/* Net */}
       <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-800 z-10 transform -translate-y-1/2"></div>

      {/* Service Lines */}
      <div className="absolute left-0 right-0 border-t-2 border-white opacity-80 z-10" style={{ top: halfL - serviceDist }}></div>
      <div className="absolute left-0 right-0 border-b-2 border-white opacity-80 z-10" style={{ bottom: halfL - serviceDist }}></div>

      {/* Center Line */}
      <div 
        className="absolute border-l-2 border-white opacity-80 z-10" 
        style={{ 
            top: halfL - serviceDist, 
            bottom: halfL - serviceDist, 
            left: '50%',
            transform: 'translateX(-50%)'
        }}
      ></div>
      
      {/* Metal Mesh representation (Corners/Sides) - Simplified as visual hints */}
      <div className="absolute top-0 left-1/4 w-1/2 h-full border-l border-r border-dashed border-white/20 pointer-events-none"></div>
    </div>
  );
};

export const BuildingRenderer: React.FC<RendererProps & { label?: string }> = ({ width, length, isSelected, color, label }) => {
  const wPx = m2px(width);
  const lPx = m2px(length);

  return (
    <div 
      style={{ width: wPx, height: lPx, backgroundColor: color || '#9ca3af' }} 
      className={`relative flex items-center justify-center border border-gray-600 transition-shadow ${isSelected ? 'shadow-[0_0_0_4px_rgba(107,114,128,0.5)]' : 'shadow-xl'}`}
    >
      <div className="absolute inset-0 bg-white opacity-10 bg-[radial-gradient(circle,transparent_20%,#000_20%)] bg-[length:4px_4px]"></div>
      <span className="relative z-10 text-xs font-bold text-white drop-shadow-md px-1 text-center pointer-events-none truncate w-full">
        {label || 'Building'}
        <div className="text-[0.6rem] font-normal opacity-80">{width}m x {length}m</div>
      </span>
      
      {/* Roof bevel effect */}
      <div className="absolute inset-0 border-4 border-white/10 pointer-events-none"></div>
    </div>
  );
};