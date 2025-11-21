
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { Sidebar } from './components/Sidebar.tsx';
import { DraggableObject } from './components/DraggableObject.tsx';
import { AIAssistant } from './components/AIAssistant.tsx';
import { PlannerItem, ItemType } from './types.ts';
import { ITEM_CONFIGS, PIXELS_PER_METER, GRID_SIZE_METERS } from './constants.ts';

const CANVAS_SIZE = 3000; // Large scrollable area
const SNAP_THRESHOLD = 15; // Pixels for drag snap
const RULER_SNAP_THRESHOLD = 20; // Pixels for ruler snap

interface SnapLines {
  x: number | null;
  y: number | null;
}

interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerX: number;
  centerY: number;
}

// Safe ID generator fallback
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export default function App() {
  const [items, setItems] = useState<PlannerItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  
  // Dragging State (Objects)
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  // Panning State (Canvas)
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });
  
  // Tools State
  const [isRulerActive, setIsRulerActive] = useState(false);
  const [isEraserActive, setIsEraserActive] = useState(false);

  const [rulerStart, setRulerStart] = useState<{ x: number; y: number } | null>(null);
  const [rulerEnd, setRulerEnd] = useState<{ x: number; y: number } | null>(null);
  const [rulerFinished, setRulerFinished] = useState(false);
  const [rulerCursor, setRulerCursor] = useState<{ x: number, y: number } | null>(null); // For visual feedback

  // Grid State
  const [showGrid, setShowGrid] = useState(true);

  // Snap Lines State
  const [snapLines, setSnapLines] = useState<SnapLines>({ x: null, y: null });

  const canvasRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // --- Helpers ---

  const getCanvasCoordinates = (e: React.MouseEvent | MouseEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom
    };
  };

  // Helper to get visual bounds accounting for rotation
  const getVisualBounds = (item: PlannerItem, xOverride?: number, yOverride?: number): Bounds => {
    const x = xOverride !== undefined ? xOverride : item.x;
    const y = yOverride !== undefined ? yOverride : item.y;
    
    const wPx = item.width * PIXELS_PER_METER;
    const lPx = item.length * PIXELS_PER_METER;
    
    // Center of the object (rotation point)
    const cx = x + wPx / 2;
    const cy = y + lPx / 2;

    const isRotated = Math.abs(item.rotation % 180) === 90;
    
    const visualWidth = isRotated ? lPx : wPx;
    const visualHeight = isRotated ? wPx : lPx;

    return {
      left: cx - visualWidth / 2,
      right: cx + visualWidth / 2,
      top: cy - visualHeight / 2,
      bottom: cy + visualHeight / 2,
      centerX: cx,
      centerY: cy
    };
  };

  // Get snap point for Ruler
  const getSnappedPoint = (x: number, y: number): { x: number, y: number, snapped: boolean } => {
    let bestX = x;
    let bestY = y;
    let minDist = RULER_SNAP_THRESHOLD;
    let snapped = false;

    // 1. Check against Item Points (Corners, Midpoints, Center)
    items.forEach(item => {
      const b = getVisualBounds(item);
      const points = [
        { x: b.left, y: b.top },
        { x: b.right, y: b.top },
        { x: b.left, y: b.bottom },
        { x: b.right, y: b.bottom }, // Corners
        { x: b.centerX, y: b.top },
        { x: b.centerX, y: b.bottom },
        { x: b.left, y: b.centerY },
        { x: b.right, y: b.centerY }, // Midpoints
        { x: b.centerX, y: b.centerY } // Center
      ];

      points.forEach(p => {
        const dist = Math.hypot(p.x - x, p.y - y);
        if (dist < minDist) {
          minDist = dist;
          bestX = p.x;
          bestY = p.y;
          snapped = true;
        }
      });
    });

    // 2. If not snapped to object, check Grid
    if (!snapped) {
      const gridSizePx = GRID_SIZE_METERS * PIXELS_PER_METER;
      const gridX = Math.round(x / gridSizePx) * gridSizePx;
      const gridY = Math.round(y / gridSizePx) * gridSizePx;
      
      if (Math.hypot(gridX - x, gridY - y) < RULER_SNAP_THRESHOLD) {
        bestX = gridX;
        bestY = gridY;
        snapped = true;
      }
    }

    return { x: bestX, y: bestY, snapped };
  };

  // --- Handlers ---

  const handleAddItem = (type: ItemType, customDims?: { w: number, l: number, label: string, color: string }) => {
    const scrollContainer = scrollContainerRef.current;
    const scrollLeft = scrollContainer?.scrollLeft || 0;
    const scrollTop = scrollContainer?.scrollTop || 0;
    const viewWidth = scrollContainer?.clientWidth || 800;
    const viewHeight = scrollContainer?.clientHeight || 600;

    // Add to center of viewport
    const centerX = (scrollLeft + viewWidth / 2) / zoom;
    const centerY = (scrollTop + viewHeight / 2) / zoom;

    const config = ITEM_CONFIGS[type];
    const width = customDims ? customDims.w : config.defaultWidth;
    const length = customDims ? customDims.l : config.defaultLength;
    const label = customDims?.label || config.name;
    const color = customDims?.color || config.color;

    const newItem: PlannerItem = {
      id: generateId(),
      type,
      x: centerX - (width * PIXELS_PER_METER) / 2,
      y: centerY - (length * PIXELS_PER_METER) / 2,
      rotation: 0,
      width,
      length,
      label,
      color
    };

    setItems(prev => [...prev, newItem]);
    setSelectedId(newItem.id);
    
    if (isRulerActive) toggleRuler();
    if (isEraserActive) toggleEraser();
  };

  const handleDelete = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    setSelectedId(prev => prev === id ? null : prev);
  }, []);

  const handleRotate = (id: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, rotation: (item.rotation + 90) % 360 };
      }
      return item;
    }));
  };

  const handleUpdateColor = (id: string, color: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, color } : item
    ));
  };

  const handleSelect = (id: string) => {
    if (isRulerActive) return;
    
    if (isEraserActive) {
      handleDelete(id);
      return;
    }

    setSelectedId(id);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // 1. Handle Tools that require clicks
    if (isRulerActive) {
       // Ruler handled by onClick, but we might want to prevent panning
       return;
    }
    if (isEraserActive) return;

    // 2. Background Click Logic
    setSelectedId(null); // Deselect items

    // 3. Start Panning (if left click)
    if (e.button === 0 && scrollContainerRef.current) {
      setIsPanning(true);
      panStart.current = {
        x: e.clientX,
        y: e.clientY,
        scrollLeft: scrollContainerRef.current.scrollLeft,
        scrollTop: scrollContainerRef.current.scrollTop
      };
    }
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 3.0));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.2));

  // Tool Handlers
  const toggleRuler = () => {
    setIsRulerActive(!isRulerActive);
    setIsEraserActive(false);
    setRulerStart(null);
    setRulerEnd(null);
    setRulerFinished(false);
    setRulerCursor(null);
    setSelectedId(null);
  };

  const toggleEraser = () => {
    setIsEraserActive(!isEraserActive);
    setIsRulerActive(false);
    setSelectedId(null);
    setRulerStart(null);
    setRulerEnd(null);
    setRulerFinished(false);
    setRulerCursor(null);
  };

  const toggleGrid = () => {
    setShowGrid(!showGrid);
  };

  const handleRulerClick = (e: React.MouseEvent) => {
    if (!isRulerActive) return;
    const { x: rawX, y: rawY } = getCanvasCoordinates(e);
    const { x, y } = getSnappedPoint(rawX, rawY);

    if (!rulerStart || rulerFinished) {
      setRulerStart({ x, y });
      setRulerEnd({ x, y });
      setRulerFinished(false);
    } else {
      setRulerEnd({ x, y });
      setRulerFinished(true);
    }
  };

  const handleRulerMove = (e: React.MouseEvent) => {
    const { x: rawX, y: rawY } = getCanvasCoordinates(e);
    const { x, y } = getSnappedPoint(rawX, rawY);
    
    setRulerCursor({ x, y });

    if (rulerStart && !rulerFinished) {
      setRulerEnd({ x, y });
    }
  };

  // Drag Handlers (Object)
  const handleObjectMouseDown = (e: React.MouseEvent, id: string) => {
    if (isRulerActive || isEraserActive) return;
    if (e.button !== 0) return;
    
    const item = items.find(i => i.id === id);
    if (!item) return;

    const { x, y } = getCanvasCoordinates(e);

    setIsDragging(true);
    dragOffset.current = {
      x: x - item.x,
      y: y - item.y
    };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    // Case 1: Panning Canvas
    if (isPanning && scrollContainerRef.current) {
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      scrollContainerRef.current.scrollLeft = panStart.current.scrollLeft - dx;
      scrollContainerRef.current.scrollTop = panStart.current.scrollTop - dy;
      return;
    }

    // Case 2: Dragging Object
    if (!isDragging || !selectedId) return;

    const draggingItem = items.find(i => i.id === selectedId);
    if (!draggingItem) return;

    const { x: mouseX, y: mouseY } = getCanvasCoordinates(e);

    // 1. Raw position
    const rawX = mouseX - dragOffset.current.x;
    const rawY = mouseY - dragOffset.current.y;

    // 2. Visual bounds
    const dragBounds = getVisualBounds(draggingItem, rawX, rawY);

    // 3. Snap Logic
    let newX = rawX;
    let newY = rawY;
    let snappedXVal: number | null = null;
    let snappedYVal: number | null = null;

    const otherItems = items.filter(i => i.id !== selectedId);
    let minDiffX = SNAP_THRESHOLD;
    let minDiffY = SNAP_THRESHOLD;

    otherItems.forEach(other => {
      const otherBounds = getVisualBounds(other);

      // Horizontal
      if (Math.abs(dragBounds.left - otherBounds.left) < minDiffX) { newX = rawX + (otherBounds.left - dragBounds.left); minDiffX = Math.abs(dragBounds.left - otherBounds.left); snappedXVal = otherBounds.left; }
      if (Math.abs(dragBounds.right - otherBounds.right) < minDiffX) { newX = rawX + (otherBounds.right - dragBounds.right); minDiffX = Math.abs(dragBounds.right - otherBounds.right); snappedXVal = otherBounds.right; }
      if (Math.abs(dragBounds.left - otherBounds.right) < minDiffX) { newX = rawX + (otherBounds.right - dragBounds.left); minDiffX = Math.abs(dragBounds.left - otherBounds.right); snappedXVal = otherBounds.right; }
      if (Math.abs(dragBounds.right - otherBounds.left) < minDiffX) { newX = rawX + (otherBounds.left - dragBounds.right); minDiffX = Math.abs(dragBounds.right - otherBounds.left); snappedXVal = otherBounds.left; }
      if (Math.abs(dragBounds.centerX - otherBounds.centerX) < minDiffX) { newX = rawX + (otherBounds.centerX - dragBounds.centerX); minDiffX = Math.abs(dragBounds.centerX - otherBounds.centerX); snappedXVal = otherBounds.centerX; }

      // Vertical
      if (Math.abs(dragBounds.top - otherBounds.top) < minDiffY) { newY = rawY + (otherBounds.top - dragBounds.top); minDiffY = Math.abs(dragBounds.top - otherBounds.top); snappedYVal = otherBounds.top; }
      if (Math.abs(dragBounds.bottom - otherBounds.bottom) < minDiffY) { newY = rawY + (otherBounds.bottom - dragBounds.bottom); minDiffY = Math.abs(dragBounds.bottom - otherBounds.bottom); snappedYVal = otherBounds.bottom; }
      if (Math.abs(dragBounds.top - otherBounds.bottom) < minDiffY) { newY = rawY + (otherBounds.bottom - dragBounds.top); minDiffY = Math.abs(dragBounds.top - otherBounds.bottom); snappedYVal = otherBounds.bottom; }
      if (Math.abs(dragBounds.bottom - otherBounds.top) < minDiffY) { newY = rawY + (otherBounds.top - dragBounds.bottom); minDiffY = Math.abs(dragBounds.bottom - otherBounds.top); snappedYVal = otherBounds.top; }
      if (Math.abs(dragBounds.centerY - otherBounds.centerY) < minDiffY) { newY = rawY + (otherBounds.centerY - dragBounds.centerY); minDiffY = Math.abs(dragBounds.centerY - otherBounds.centerY); snappedYVal = otherBounds.centerY; }
    });

    // Grid Snap fallback
    const gridSizePx = GRID_SIZE_METERS * PIXELS_PER_METER;
    if (snappedXVal === null) newX = Math.round(newX / gridSizePx) * gridSizePx;
    if (snappedYVal === null) newY = Math.round(newY / gridSizePx) * gridSizePx;

    setSnapLines({ x: snappedXVal, y: snappedYVal });

    setItems(prev => prev.map(item => {
      if (item.id === selectedId) {
        return { ...item, x: newX, y: newY };
      }
      return item;
    }));
  }, [isDragging, isPanning, selectedId, items, zoom]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsPanning(false);
    setSnapLines({ x: null, y: null });
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      // Delete
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) handleDelete(selectedId);
      } 
      // Escape
      else if (e.key === 'Escape') {
        setSelectedId(null);
        setIsRulerActive(false);
        setIsEraserActive(false);
        setRulerStart(null);
        setRulerFinished(false);
        setRulerCursor(null);
      }
      // Nudge
      else if (selectedId && !isDragging) {
        const nudgeAmount = e.shiftKey ? 10 : 1;
        let dx = 0;
        let dy = 0;
        
        switch(e.key) {
          case 'ArrowLeft': dx = -nudgeAmount; break;
          case 'ArrowRight': dx = nudgeAmount; break;
          case 'ArrowUp': dy = -nudgeAmount; break;
          case 'ArrowDown': dy = nudgeAmount; break;
          default: return; // Exit if not arrow key
        }

        setItems(prev => prev.map(item => {
          if (item.id === selectedId) return { ...item, x: item.x + dx, y: item.y + dy };
          return item;
        }));
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, isDragging, handleDelete]);

  // Global Mouse Listeners
  useEffect(() => {
    if (isDragging || isPanning) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isPanning, handleMouseMove, handleMouseUp]);

  // Center canvas on mount
  useEffect(() => {
    if (scrollContainerRef.current) {
      const sc = scrollContainerRef.current;
      sc.scrollTop = (CANVAS_SIZE - sc.clientHeight) / 2;
      sc.scrollLeft = (CANVAS_SIZE - sc.clientWidth) / 2;
    }
  }, []);

  const selectedItem = items.find(i => i.id === selectedId);

  const renderRulerOverlay = () => {
    const parts = [];
    if (rulerCursor) {
      parts.push(
        <div key="cursor" className="absolute w-4 h-4 border-2 border-indigo-500 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 bg-white/20" style={{ left: rulerCursor.x, top: rulerCursor.y }} />
      );
    }
    if (rulerStart && rulerEnd) {
      const dx = rulerEnd.x - rulerStart.x;
      const dy = rulerEnd.y - rulerStart.y;
      const distanceMeters = Math.sqrt(dx*dx + dy*dy) / PIXELS_PER_METER;
      const midX = (rulerStart.x + rulerEnd.x) / 2;
      const midY = (rulerStart.y + rulerEnd.y) / 2;
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      parts.push(
        <React.Fragment key="measure">
          <div className="absolute w-3 h-3 bg-indigo-600 rounded-full -translate-x-1/2 -translate-y-1/2 border-2 border-white shadow-sm pointer-events-none" style={{ left: rulerStart.x, top: rulerStart.y }} />
          <div className="absolute w-3 h-3 bg-indigo-600 rounded-full -translate-x-1/2 -translate-y-1/2 border-2 border-white shadow-sm pointer-events-none" style={{ left: rulerEnd.x, top: rulerEnd.y }} />
          <div className="absolute bg-indigo-500 origin-left pointer-events-none shadow-sm" style={{ left: rulerStart.x, top: rulerStart.y, width: Math.sqrt(dx*dx + dy*dy), height: '2px', transform: `rotate(${angle}deg)` }} />
          <div className="absolute bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-md pointer-events-none whitespace-nowrap z-50" style={{ left: midX, top: midY - 15, transform: `translate(-50%, -50%)` }}>
            {distanceMeters.toFixed(2)}m
          </div>
        </React.Fragment>
      );
    }
    return parts;
  };

  // Determine cursor style
  let cursorStyle = 'default';
  if (isRulerActive) cursorStyle = 'crosshair';
  else if (isEraserActive) cursorStyle = 'not-allowed'; // Using not-allowed for eraser visual
  else if (isPanning) cursorStyle = 'grabbing';
  else cursorStyle = 'grab';

  return (
    <div className="relative w-full h-full isolate overflow-hidden bg-gray-100 flex">
      <Sidebar 
        onAddItem={handleAddItem} 
        selectedItem={selectedItem}
        onUpdateColor={handleUpdateColor}
        onDeleteItem={handleDelete}
        isRulerActive={isRulerActive}
        onToggleRuler={toggleRuler}
        showGrid={showGrid}
        onToggleGrid={toggleGrid}
        isEraserActive={isEraserActive}
        onToggleEraser={toggleEraser}
      />
      
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-auto relative bg-gray-200 no-scrollbar"
      >
        {/* Zoom Controls */}
        <div className="fixed top-4 right-4 flex flex-col gap-2 bg-white p-2 rounded-lg shadow-lg border border-gray-200 z-50">
          <button onClick={handleZoomIn} className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Zoom In">
            <ZoomIn size={20} />
          </button>
          <div className="text-xs text-center font-mono text-gray-500">{Math.round(zoom * 100)}%</div>
          <button onClick={handleZoomOut} className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Zoom Out">
            <ZoomOut size={20} />
          </button>
        </div>

        <div 
          ref={canvasRef}
          className={`relative bg-white shadow-inner origin-top-left ${showGrid ? 'bg-grid-pattern' : ''}`}
          style={{ 
            width: CANVAS_SIZE, 
            height: CANVAS_SIZE,
            transform: `scale(${zoom})`,
            backgroundSize: `${PIXELS_PER_METER * GRID_SIZE_METERS}px ${PIXELS_PER_METER * GRID_SIZE_METERS}px`,
            cursor: cursorStyle
          }}
          onMouseDown={handleCanvasMouseDown}
          onClick={handleRulerClick} // Only for Ruler tool clicks
          onMouseMove={isRulerActive ? handleRulerMove : undefined} // Optimization: only attach if ruler active (panning/drag handled globally)
        >
           <div className="absolute top-4 left-4 pointer-events-none text-xs text-gray-400 select-none" style={{ transform: `scale(${1/zoom})`, transformOrigin: 'top left' }}>
             1 Grid Square = {GRID_SIZE_METERS}m x {GRID_SIZE_METERS}m
           </div>

           {items.map(item => (
             <DraggableObject 
               key={item.id}
               item={item}
               isSelected={selectedId === item.id}
               onSelect={handleSelect}
               onMouseDown={handleObjectMouseDown}
               onRotate={handleRotate}
               onDelete={handleDelete}
             />
           ))}

            {isDragging && (
              <>
                {snapLines.x !== null && <div className="absolute top-0 bottom-0 border-l border-dashed border-red-500 z-40 pointer-events-none opacity-75" style={{ left: snapLines.x, borderWidth: `${1/zoom}px` }} />}
                {snapLines.y !== null && <div className="absolute left-0 right-0 border-t border-dashed border-red-500 z-40 pointer-events-none opacity-75" style={{ top: snapLines.y, borderWidth: `${1/zoom}px` }} />}
              </>
            )}

           {isRulerActive && <div className="absolute inset-0 z-50 pointer-events-none">{renderRulerOverlay()}</div>}
        </div>
      </div>
      <AIAssistant />
    </div>
  );
}
