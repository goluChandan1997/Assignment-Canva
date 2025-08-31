import { Layers, Eye, Trash2, Type, Square, Circle, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CanvasElement } from "../CardEditor";

interface LayerPanelProps {
  elements: CanvasElement[];
  selectedElement: CanvasElement | null;
  onSelectElement: (element: CanvasElement) => void;
  onDeleteElement: () => void;
  onReorderElements: (dragIndex: number, dropIndex: number) => void;
}

export const LayerPanel = ({
  elements,
  selectedElement,
  onSelectElement,
  onDeleteElement,
}: LayerPanelProps) => {
  const getElementIcon = (type: string) => {
    switch (type) {
      case 'text':
        return <Type className="w-4 h-4" />;
      case 'rectangle':
        return <Square className="w-4 h-4" />;
      case 'circle':
        return <Circle className="w-4 h-4" />;
      case 'image':
        return <Image className="w-4 h-4" />;
      default:
        return <Square className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-panel-foreground flex items-center gap-2">
          <Layers className="w-4 h-4" />
          Layers
        </h2>
        {selectedElement && (
          <Button
            variant="destructive"
            size="sm"
            onClick={onDeleteElement}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="h-80">
        <div className="space-y-1">
          {elements.slice().reverse().map((element, index) => (
            <div
              key={element.id}
              className={`
                flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors
                ${selectedElement?.id === element.id 
                  ? 'bg-primary/20 border border-primary/30' 
                  : 'hover:bg-panel-accent'
                }
              `}
              onClick={() => onSelectElement(element)}
            >
              <div className="text-panel-foreground">
                {getElementIcon(element.type)}
              </div>
              
              <span className="flex-1 text-sm text-panel-foreground truncate">
                {element.name}
              </span>
              
              <Button
                variant="ghost"
                size="sm"
                className="p-1 h-auto text-panel-foreground"
              >
                <Eye className="w-3 h-3" />
              </Button>
            </div>
          ))}
          
          {elements.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No elements yet</p>
              <p className="text-xs">Add some elements to get started</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};