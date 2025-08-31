import { Type, Square, Circle, Image, Undo2, Redo2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useRef } from "react";

interface ToolbarProps {
  onAddText: () => void;
  onAddRectangle: () => void;
  onAddCircle: () => void;
  onAddImage: (file: File) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const Toolbar = ({
  onAddText,
  onAddRectangle,
  onAddCircle,
  onAddImage,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: ToolbarProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onAddImage(file);
    }
  };

  return (
    <div className="p-4 border-b border-panel-border">
      <h2 className="text-sm font-semibold text-panel-foreground mb-4">Tools</h2>
      
      {/* Undo/Redo */}
      <div className="flex gap-2 mb-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={onUndo}
          disabled={!canUndo}
          className="flex-1"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRedo}
          disabled={!canRedo}
          className="flex-1"
        >
          <Redo2 className="w-4 h-4" />
        </Button>
      </div>

      <Separator className="my-4" />

      {/* Add Elements */}
      <div className="space-y-2">
        <Button
          variant="secondary"
          className="w-full justify-start"
          onClick={onAddText}
        >
          <Type className="w-4 h-4 mr-2" />
          Add Text
        </Button>
        
        <Button
          variant="secondary"
          className="w-full justify-start"
          onClick={onAddRectangle}
        >
          <Square className="w-4 h-4 mr-2" />
          Add Rectangle
        </Button>
        
        <Button
          variant="secondary"
          className="w-full justify-start"
          onClick={onAddCircle}
        >
          <Circle className="w-4 h-4 mr-2" />
          Add Circle
        </Button>
        
        <Button
          variant="secondary"
          className="w-full justify-start"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload Image
        </Button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>
    </div>
  );
};