import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas as FabricCanvas, Rect, Circle, IText, FabricImage, Object as FabricObject } from "fabric";
import { Toolbar } from "./editor/Toolbar";
import { LayerPanel } from "./editor/LayerPanel";
import { PropertiesPanel } from "./editor/PropertiesPanel";
import { ExportPanel } from "./editor/ExportPanel";
import { toast } from "@/components/ui/sonner";

// Extended Fabric.js object interface with custom properties
interface ExtendedFabricObject extends FabricObject {
  id?: string;
  name?: string;
}

export interface CanvasElement {
  id: string;
  type: 'text' | 'rectangle' | 'circle' | 'image';
  name: string;
  fabricObject?: ExtendedFabricObject;
}

export const CardEditor = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<CanvasElement | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Canvas dimensions for business card (3.5" x 2" at 300 DPI)
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 350;

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      backgroundColor: "#ffffff",
      selection: true,
      preserveObjectStacking: true,
    });

    // Add grid pattern
    const gridSize = 20;
    const grid = [];
    
    for (let i = 0; i < CANVAS_WIDTH / gridSize; i++) {
      grid.push(
        `<line x1="${i * gridSize}" y1="0" x2="${i * gridSize}" y2="${CANVAS_HEIGHT}" stroke="#f0f0f0" stroke-width="1"/>`
      );
    }
    
    for (let i = 0; i < CANVAS_HEIGHT / gridSize; i++) {
      grid.push(
        `<line x1="0" y1="${i * gridSize}" x2="${CANVAS_WIDTH}" y2="${i * gridSize}" stroke="#f0f0f0" stroke-width="1"/>`
      );
    }

    const gridPattern = `<svg width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" xmlns="http://www.w3.org/2000/svg">${grid.join('')}</svg>`;
    const gridUrl = 'data:image/svg+xml;base64,' + btoa(gridPattern);
    
    FabricImage.fromURL(gridUrl).then((img) => {
      img.set({
        opacity: 0.1,
        evented: false,
        selectable: false,
      });
      canvas.backgroundImage = img;
      canvas.renderAll();
    });

    setFabricCanvas(canvas);

    // Handle selection changes
    canvas.on('selection:created', (e) => {
      const activeObject = e.selected?.[0];
      if (activeObject && (activeObject as ExtendedFabricObject).id) {
        const element = elements.find(el => el.id === (activeObject as ExtendedFabricObject).id);
        setSelectedElement(element || null);
      }
    });

    canvas.on('selection:updated', (e) => {
      const activeObject = e.selected?.[0];
      if (activeObject && (activeObject as ExtendedFabricObject).id) {
        const element = elements.find(el => el.id === (activeObject as ExtendedFabricObject).id);
        setSelectedElement(element || null);
      }
    });

    canvas.on('selection:cleared', () => {
      setSelectedElement(null);
    });

    // Save state on object modifications
    canvas.on('object:modified', () => {
      saveState();
    });

    // Handle keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          undo();
        } else if (e.key === 'z' && e.shiftKey || e.key === 'y') {
          e.preventDefault();
          redo();
        }
      }
      
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      canvas.dispose();
    };
  }, []);

  const updateElementsList = useCallback(() => {
    if (!fabricCanvas) return;
    
    const objects = fabricCanvas.getObjects();
    const newElements: CanvasElement[] = objects.map(obj => ({
      id: (obj as ExtendedFabricObject).id || generateId(),
      type: getObjectType(obj),
      name: (obj as ExtendedFabricObject).name || `${getObjectType(obj)} ${objects.indexOf(obj) + 1}`,
      fabricObject: obj as ExtendedFabricObject
    }));
    
    setElements(newElements);
  }, [fabricCanvas]);

  const generateId = () => {
    return Math.random().toString(36).substr(2, 9);
  };

  const getObjectType = (obj: FabricObject): 'text' | 'rectangle' | 'circle' | 'image' => {
    if (obj.type === 'i-text' || obj.type === 'text') return 'text';
    if (obj.type === 'rect') return 'rectangle';
    if (obj.type === 'circle') return 'circle';
    if (obj.type === 'image') return 'image';
    return 'rectangle';
  };

  // Show welcome toast only once when component mounts
  useEffect(() => {
    toast("Card editor ready! Start designing your business card.", {
      duration: 4000,
      dismissible: true,
    });
  }, []);

  // Update elements list when canvas is initialized
  useEffect(() => {
    if (fabricCanvas) {
      updateElementsList();
    }
  }, [fabricCanvas, updateElementsList]);

  const saveState = () => {
    if (!fabricCanvas) return;
    
    const state = JSON.stringify(fabricCanvas.toJSON());
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(state);
    
    if (newHistory.length > 20) {
      newHistory.shift();
    } else {
      setHistoryIndex(historyIndex + 1);
    }
    
    setHistory(newHistory);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      loadState(previousState);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      loadState(nextState);
    }
  };

  const loadState = (state: string) => {
    if (!fabricCanvas) return;
    
    try {
      const data = JSON.parse(state);
      fabricCanvas.loadFromJSON(data).then(() => {
        fabricCanvas.renderAll();
        updateElementsList();
      });
    } catch (error) {
      console.error('Error loading state:', error);
    }
  };

  const addText = () => {
    if (!fabricCanvas) return;
    
    const id = generateId();
    const text = new IText('Your Text Here', {
      left: 100,
      top: 100,
      fontFamily: 'Arial',
      fontSize: 24,
      fill: '#000000',
    });
    
    (text as ExtendedFabricObject).id = id;
    (text as ExtendedFabricObject).name = `Text ${elements.length + 1}`;
    
    fabricCanvas.add(text);
    fabricCanvas.setActiveObject(text);
    updateElementsList();
    saveState();
  };

  const addRectangle = () => {
    if (!fabricCanvas) return;
    
    const id = generateId();
    const rect = new Rect({
      left: 100,
      top: 100,
      width: 120,
      height: 80,
      fill: '#3b82f6',
    });
    
    (rect as ExtendedFabricObject).id = id;
    (rect as ExtendedFabricObject).name = `Rectangle ${elements.length + 1}`;
    
    fabricCanvas.add(rect);
    fabricCanvas.setActiveObject(rect);
    updateElementsList();
    saveState();
  };

  const addCircle = () => {
    if (!fabricCanvas) return;
    
    const id = generateId();
    const circle = new Circle({
      left: 100,
      top: 100,
      radius: 50,
      fill: '#ef4444',
    });
    
    (circle as ExtendedFabricObject).id = id;
    (circle as ExtendedFabricObject).name = `Circle ${elements.length + 1}`;
    
    fabricCanvas.add(circle);
    fabricCanvas.setActiveObject(circle);
    updateElementsList();
    saveState();
  };

  const addImage = (file: File) => {
    if (!fabricCanvas) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const imgUrl = event.target?.result as string;
      FabricImage.fromURL(imgUrl).then((img) => {
        const id = generateId();
        img.set({
          left: 100,
          top: 100,
          scaleX: 0.5,
          scaleY: 0.5,
        });
        
        (img as ExtendedFabricObject).id = id;
        (img as ExtendedFabricObject).name = `Image ${elements.length + 1}`;
        
        fabricCanvas.add(img);
        fabricCanvas.setActiveObject(img);
        updateElementsList();
        saveState();
      });
    };
    reader.readAsDataURL(file);
  };

  const deleteSelected = () => {
    if (!fabricCanvas) return;
    
    const activeObjects = fabricCanvas.getActiveObjects();
    if (activeObjects.length > 0) {
      activeObjects.forEach(obj => fabricCanvas.remove(obj));
      fabricCanvas.discardActiveObject();
      updateElementsList();
      saveState();
      setSelectedElement(null);
    }
  };

  const selectElement = (element: CanvasElement) => {
    if (!fabricCanvas || !element.fabricObject) return;
    
    fabricCanvas.setActiveObject(element.fabricObject);
    fabricCanvas.renderAll();
    setSelectedElement(element);
  };

  const updateElementOrder = (dragIndex: number, dropIndex: number) => {
    if (!fabricCanvas) return;
    
    const objects = fabricCanvas.getObjects();
    const draggedObject = objects[dragIndex];
    
    fabricCanvas.remove(draggedObject);
    fabricCanvas.insertAt(dropIndex, draggedObject);
    
    updateElementsList();
    saveState();
  };

  return (
    <div className="h-screen bg-background flex">
      {/* Left Sidebar - Tools and Layers */}
      <div className="w-80 editor-panel border-r border-panel-border flex flex-col">
        <Toolbar
          onAddText={addText}
          onAddRectangle={addRectangle}
          onAddCircle={addCircle}
          onAddImage={addImage}
          onUndo={undo}
          onRedo={redo}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
        />
        
        <div className="flex-1 overflow-hidden">
          <LayerPanel
            elements={elements}
            selectedElement={selectedElement}
            onSelectElement={selectElement}
            onDeleteElement={deleteSelected}
            onReorderElements={updateElementOrder}
          />
        </div>
      </div>

      {/* Center - Canvas */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="editor-canvas rounded-lg overflow-hidden">
          <canvas ref={canvasRef} className="border border-border" />
        </div>
      </div>

      {/* Right Sidebar - Properties and Export */}
      <div className="w-80 editor-panel border-l border-panel-border flex flex-col">
        <PropertiesPanel
          selectedElement={selectedElement}
          fabricCanvas={fabricCanvas}
          onUpdate={() => {
            updateElementsList();
            saveState();
          }}
        />
        
        <ExportPanel
          fabricCanvas={fabricCanvas}
          canvasWidth={CANVAS_WIDTH}
          canvasHeight={CANVAS_HEIGHT}
        />
      </div>
    </div>
  );
};