import React, { useState, useEffect } from 'react';
import { Plus, Map, Square, Grid3X3, Info, PaintBucket, Trash2, Ruler, Grid, Eraser } from 'lucide-react';
import { ItemType, PlannerItem } from '../types.ts';

interface SidebarProps {
  onAddItem: (type: ItemType, customDims?: { w: number, l: number, label: string, color: string }) => void;
  selectedItem?: PlannerItem;
  onUpdateColor: (id: string, color: string) => void;
  onDeleteItem?: (id: string) => void;
  isRulerActive: boolean;
  onToggleRuler: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  isEraserActive: boolean;
  onToggleEraser: () => void;
}

const PRESETS = [
  '#6b7280', // Gray
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#ffffff', // White
  '#c24129', // Clay
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  onAddItem, 
  selectedItem, 
  onUpdateColor, 
  onDeleteItem,
  isRulerActive,
  onToggleRuler,
  showGrid,
  onToggleGrid,
  isEraserActive,
  onToggleEraser
}) => {
  const [customWidth, setCustomWidth] = useState(10);
  const [customLength, setCustomLength] = useState(10);
  const [buildingLabel, setBuildingLabel] = useState('Clubhouse');
  const [customColor, setCustomColor] = useState('#6b7280');

  // Reset local color state when selection changes to reflect selected item's color
  const [editColor, setEditColor] = useState(selectedItem?.color || '#6b7280');

  useEffect(() => {
    if (selectedItem?.color) {
      setEditColor(selectedItem.color);
    }
  }, [selectedItem?.id, selectedItem?.color]);

  const handleColorChange = (id: string, color: string) => {
    setEditColor(color);
    onUpdateColor(id, color);
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full shadow-xl z-20">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Map className="text-blue-600" />
          CourtPlanner
        </h1>
        <p className="text-sm text-gray-500 mt-1">Design your sports complex</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        
        {/* Tools Section */}
        <section>
           <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Tools</h2>
           <div className="flex gap-2">
              <button
                onClick={onToggleRuler}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg border transition-all text-sm font-medium ${isRulerActive ? 'bg-indigo-100 border-indigo-500 text-indigo-700 shadow-inner' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'}`}
              >
                <Ruler size={18} />
                {isRulerActive ? 'Measuring' : 'Ruler'}
              </button>

              <button
                onClick={onToggleEraser}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg border transition-all text-sm font-medium ${isEraserActive ? 'bg-red-100 border-red-500 text-red-700 shadow-inner' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'}`}
              >
                <Eraser size={18} />
                {isEraserActive ? 'Erasing' : 'Eraser'}
              </button>
           </div>
           <div className="mt-2">
              <button
                onClick={onToggleGrid}
                className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg border transition-all text-sm font-medium ${showGrid ? 'bg-gray-100 border-gray-400 text-gray-800 shadow-inner' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'}`}
              >
                <Grid size={18} />
                {showGrid ? 'Hide Grid' : 'Show Grid'}
              </button>
           </div>
        </section>

        {/* Edit Selected Item Section */}
        {selectedItem && (
          <section className="animate-in slide-in-from-left-4 fade-in duration-300 bg-blue-50/50 p-4 rounded-xl border border-blue-100 ring-1 ring-blue-200 shadow-sm">
             <div className="flex justify-between items-center mb-4">
               <h2 className="text-xs font-bold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                 <PaintBucket size={14} />
                 Edit {selectedItem.type === ItemType.BUILDING ? 'Structure' : 'Court'}
               </h2>
               {onDeleteItem && (
                 <button 
                   onClick={() => onDeleteItem(selectedItem.id)}
                   className="text-red-500 hover:bg-red-100 p-1 rounded transition-colors"
                   title="Delete Item"
                 >
                   <Trash2 size={14} />
                 </button>
               )}
             </div>
             
             <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-medium text-gray-600">Color</label>
                    <span className="text-[10px] font-mono text-gray-400 uppercase">{editColor}</span>
                  </div>
                  
                  {/* Presets */}
                  <div className="grid grid-cols-6 gap-2 mb-3">
                    {PRESETS.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleColorChange(selectedItem.id, color)}
                        className={`w-6 h-6 rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-110 focus:outline-none ${editColor === color ? 'ring-2 ring-blue-500 ring-offset-2 scale-105' : ''}`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                  
                  {/* Custom Input */}
                  <div className="flex gap-2 items-center">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-gray-300 shadow-sm group cursor-pointer">
                      <input 
                        type="color" 
                        value={editColor}
                        onChange={(e) => handleColorChange(selectedItem.id, e.target.value)}
                        className="absolute -top-2 -left-2 w-16 h-16 p-0 border-0 cursor-pointer"
                      />
                    </div>
                    <input 
                      type="text"
                      value={editColor}
                      onChange={(e) => handleColorChange(selectedItem.id, e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg uppercase focus:ring-2 focus:ring-blue-500 outline-none font-mono text-gray-600"
                    />
                  </div>
                </div>
             </div>
          </section>
        )}

        {/* Standard Courts Section */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Standard Courts</h2>
          <div className="space-y-3">
            <button
              onClick={() => onAddItem(ItemType.TENNIS_COURT)}
              className="w-full flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all group text-left bg-white hover:shadow-md"
            >
              <div className="w-10 h-10 rounded bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-200">
                <Grid3X3 size={20} />
              </div>
              <div>
                <div className="font-medium text-gray-900">Tennis Court</div>
                <div className="text-xs text-gray-500">23.77m x 10.97m</div>
              </div>
              <Plus size={16} className="ml-auto text-gray-400 group-hover:text-blue-500" />
            </button>

            <button
              onClick={() => onAddItem(ItemType.PADEL_COURT)}
              className="w-full flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all group text-left bg-white hover:shadow-md"
            >
              <div className="w-10 h-10 rounded bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-200">
                <Grid3X3 size={20} />
              </div>
              <div>
                <div className="font-medium text-gray-900">Padel Court</div>
                <div className="text-xs text-gray-500">20m x 10m</div>
              </div>
              <Plus size={16} className="ml-auto text-gray-400 group-hover:text-emerald-500" />
            </button>
          </div>
        </section>

        {/* Custom Building Section */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Custom Structure</h2>
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Square size={16} className="text-gray-500" />
              <span className="font-medium text-sm text-gray-700">New Building</span>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Label</label>
                <input 
                  type="text" 
                  value={buildingLabel}
                  onChange={(e) => setBuildingLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g. Gym"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Width (m)</label>
                  <input 
                    type="number" 
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Length (m)</label>
                  <input 
                    type="number" 
                    value={customLength}
                    onChange={(e) => setCustomLength(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Color</label>
                <div className="flex gap-2">
                  <div className="relative w-8 h-8 rounded overflow-hidden border border-gray-300 shrink-0 cursor-pointer">
                     <input 
                        type="color" 
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="absolute -top-2 -left-2 w-12 h-12 p-0 border-0 cursor-pointer"
                      />
                  </div>
                  <div className="flex-1 grid grid-cols-5 gap-1">
                      {PRESETS.slice(0, 5).map(c => (
                        <button
                          key={c}
                          onClick={() => setCustomColor(c)}
                          style={{ backgroundColor: c }}
                          className={`rounded-sm border border-gray-200 hover:scale-105 transition-transform ${customColor === c ? 'ring-1 ring-offset-1 ring-gray-400' : ''}`}
                        />
                      ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onAddItem(ItemType.BUILDING, { w: customWidth, l: customLength, label: buildingLabel, color: customColor })}
              className="w-full mt-2 bg-gray-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg transform active:scale-95 duration-150"
            >
              <Plus size={16} />
              Add Building
            </button>
          </div>
        </section>

        <div className="mt-auto bg-blue-50 p-4 rounded-lg border border-blue-100">
          <div className="flex gap-2 items-start">
            <Info size={16} className="text-blue-600 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-800 leading-relaxed">
              <strong>Tip:</strong> Use the AI Assistant to ask about optimal layouts or select an item to customize its color.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};