import { useState, useEffect } from "react";
import { Settings, Type, Palette, Move, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { HexColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CanvasElement } from "../CardEditor";
import { Canvas as FabricCanvas, Object as FabricObject } from "fabric";

// Extended interface for text objects
interface TextFabricObject extends FabricObject {
  fontSize?: number;
  fontFamily?: string;
  text?: string;
}

interface PropertiesPanelProps {
  selectedElement: CanvasElement | null;
  fabricCanvas: FabricCanvas | null;
  onUpdate: () => void;
}

interface ElementProperties {
  left: number;
  top: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  fill: string;
  fontSize?: number;
  fontFamily?: string;
  text?: string;
}

export const PropertiesPanel = ({
  selectedElement,
  fabricCanvas,
  onUpdate,
}: PropertiesPanelProps) => {
  const [properties, setProperties] = useState<ElementProperties>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    rotation: 0,
    opacity: 100,
    fill: '#000000',
  });

  useEffect(() => {
    if (selectedElement?.fabricObject) {
      const obj = selectedElement.fabricObject;
      setProperties({
        left: Math.round(obj.left || 0),
        top: Math.round(obj.top || 0),
        width: Math.round(obj.width * (obj.scaleX || 1)),
        height: Math.round(obj.height * (obj.scaleY || 1)),
        rotation: Math.round(obj.angle || 0),
        opacity: Math.round((obj.opacity || 1) * 100),
        fill: typeof obj.fill === 'string' ? obj.fill : '#000000',
        fontSize: (obj as TextFabricObject).fontSize || 16,
        fontFamily: (obj as TextFabricObject).fontFamily || 'Arial',
        text: (obj as TextFabricObject).text || '',
      });
    }
  }, [selectedElement]);

  const updateProperty = (key: keyof ElementProperties, value: number | string) => {
    if (!selectedElement?.fabricObject) return;

    const obj = selectedElement.fabricObject;
    
    if (key === 'width' || key === 'height') {
      const scaleX = key === 'width' ? (value as number) / (obj.width || 1) : (obj.scaleX || 1);
      const scaleY = key === 'height' ? (value as number) / (obj.height || 1) : (obj.scaleY || 1);
      obj.set({ scaleX, scaleY });
    } else if (key === 'opacity') {
      obj.set({ opacity: (value as number) / 100 });
    } else if (key === 'rotation') {
      obj.set({ angle: value });
    } else {
      obj.set({ [key]: value });
    }
    
    fabricCanvas?.renderAll();
    onUpdate();
    
    setProperties(prev => ({ ...prev, [key]: value }));
  };

  if (!selectedElement) {
    return (
      <div className="p-4">
        <div className="text-center py-8 text-muted-foreground">
          <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No element selected</p>
          <p className="text-xs">Select an element to edit its properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border-b border-panel-border">
      <h2 className="text-sm font-semibold text-panel-foreground mb-4 flex items-center gap-2">
        <Settings className="w-4 h-4" />
        Properties
      </h2>

      <div className="space-y-4">
        {/* Position */}
        <div>
          <Label className="text-xs text-panel-foreground mb-2 flex items-center gap-1">
            <Move className="w-3 h-3" />
            Position
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-muted-foreground">X</Label>
              <Input
                type="number"
                value={properties.left}
                onChange={(e) => updateProperty('left', parseInt(e.target.value))}
                className="h-8"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Y</Label>
              <Input
                type="number"
                value={properties.top}
                onChange={(e) => updateProperty('top', parseInt(e.target.value))}
                className="h-8"
              />
            </div>
          </div>
        </div>

        {/* Size */}
        <div>
          <Label className="text-xs text-panel-foreground mb-2">Size</Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-muted-foreground">Width</Label>
              <Input
                type="number"
                value={properties.width}
                onChange={(e) => updateProperty('width', parseInt(e.target.value))}
                className="h-8"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Height</Label>
              <Input
                type="number"
                value={properties.height}
                onChange={(e) => updateProperty('height', parseInt(e.target.value))}
                className="h-8"
              />
            </div>
          </div>
        </div>

        {/* Rotation */}
        <div>
          <Label className="text-xs text-panel-foreground mb-2 flex items-center gap-1">
            <RotateCw className="w-3 h-3" />
            Rotation
          </Label>
          <Slider
            value={[properties.rotation]}
            onValueChange={([value]) => updateProperty('rotation', value)}
            min={-180}
            max={180}
            step={1}
            className="w-full"
          />
          <div className="text-xs text-muted-foreground mt-1">{properties.rotation}°</div>
        </div>

        {/* Opacity */}
        <div>
          <Label className="text-xs text-panel-foreground mb-2">Opacity</Label>
          <Slider
            value={[properties.opacity]}
            onValueChange={([value]) => updateProperty('opacity', value)}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
          <div className="text-xs text-muted-foreground mt-1">{properties.opacity}%</div>
        </div>

        <Separator />

        {/* Text Properties */}
        {selectedElement.type === 'text' && (
          <>
            <div>
              <Label className="text-xs text-panel-foreground mb-2 flex items-center gap-1">
                <Type className="w-3 h-3" />
                Text
              </Label>
              <Input
                value={properties.text || ''}
                onChange={(e) => updateProperty('text', e.target.value)}
                placeholder="Enter text..."
                className="h-8"
              />
            </div>

            <div>
              <Label className="text-xs text-panel-foreground mb-2">Font Family</Label>
              <Select value={properties.fontFamily || 'Arial'} onValueChange={(value) => updateProperty('fontFamily', value)}>
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Arial">Arial</SelectItem>
                  <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                  <SelectItem value="Helvetica">Helvetica</SelectItem>
                  <SelectItem value="Georgia">Georgia</SelectItem>
                  <SelectItem value="Verdana">Verdana</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-panel-foreground mb-2">Font Size</Label>
              <Slider
                value={[properties.fontSize || 16]}
                onValueChange={([value]) => updateProperty('fontSize', value)}
                min={8}
                max={72}
                step={1}
                className="w-full"
              />
              <div className="text-xs text-muted-foreground mt-1">{properties.fontSize || 16}px</div>
            </div>
          </>
        )}

        {/* Color */}
        <div>
          <Label className="text-xs text-panel-foreground mb-2 flex items-center gap-1">
            <Palette className="w-3 h-3" />
            Color
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full h-8 p-1"
              >
                <div
                  className="w-full h-full rounded border"
                  style={{ backgroundColor: properties.fill }}
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" side="left">
              <HexColorPicker
                color={properties.fill}
                onChange={(color) => updateProperty('fill', color)}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
};