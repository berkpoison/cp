import React from 'react';
import { PlannerItem, ItemType } from '../types.ts';
import { TennisCourtRenderer, PadelCourtRenderer, BuildingRenderer } from './ObjectRenderers.tsx';
import { RotateCw, Trash2 } from 'lucide-react';

interface DraggableObjectProps {
  item: PlannerItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onRotate: (id: string) => void;
  onDelete: (id: string) => void;
}

export const DraggableObject: React.FC<DraggableObjectProps> = ({
  item,
  isSelected,
  onSelect,
  onMouseDown,
  onRotate,
  onDelete
}) => {
  
  const renderContent = () => {
    switch (item.type) {
      case ItemType.TENNIS_COURT:
        return <TennisCourtRenderer width={item.width} length={item.length} isSelected={isSelected} color={item.color} />;
      case ItemType.PADEL_COURT:
        return <PadelCourtRenderer width={item.width} length={item.length} isSelected={isSelected} color={item.color} />;
      case ItemType.BUILDING:
        return <BuildingRenderer width={item.width} length={item.length} isSelected={isSelected} color={item.color} label={item.label} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="absolute group select-none"
      style={{
        transform: `translate(${item.x}px, ${item.y}px) rotate(${item.rotation}deg)`,
        transformOrigin: 'center center',
        cursor: isSelected ? 'move' : 'pointer',
        zIndex: isSelected ? 50 : 10,
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        onSelect(item.id);
        onMouseDown(e, item.id);
      }}
    >
      {/* Label above object */}
      <div 
        className={`absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/75 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        style={{ transform: `translate(-50%, 0) rotate(${-item.rotation}deg)` }} // Counter-rotate label
      >
        {item.type.replace('_', ' ')}
      </div>

      {/* The Rendered Object */}
      <div className="relative">
        {renderContent()}
      </div>

      {/* Controls Overlay (Visible when selected) */}
      {isSelected && (
        <>
          {/* Rotate Handle */}
          <button
            className="absolute -right-12 top-1/2 transform -translate-y-1/2 bg-white p-1.5 rounded-full shadow-lg hover:bg-gray-50 border border-gray-200 z-50"
            onMouseDown={(e) => { e.stopPropagation(); onRotate(item.id); }}
            title="Rotate 90°"
            style={{ transform: `translate(0, -50%) rotate(${-item.rotation}deg)` }} // Keep icon upright-ish
          >
            <RotateCw size={16} className="text-gray-700" />
          </button>

          {/* Delete Handle */}
          <button
            className="absolute -left-12 top-1/2 transform -translate-y-1/2 bg-white p-1.5 rounded-full shadow-lg hover:bg-red-50 border border-gray-200 z-50"
            onMouseDown={(e) => { e.stopPropagation(); onDelete(item.id); }}
            title="Delete"
            style={{ transform: `translate(0, -50%) rotate(${-item.rotation}deg)` }}
          >
            <Trash2 size={16} className="text-red-600" />
          </button>
        </>
      )}
    </div>
  );
};