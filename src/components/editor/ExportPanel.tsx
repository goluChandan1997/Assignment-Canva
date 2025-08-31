import { Download, FileImage, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import jsPDF from 'jspdf';
import { Canvas as FabricCanvas } from "fabric";

interface ExportPanelProps {
  fabricCanvas: FabricCanvas | null;
  canvasWidth: number;
  canvasHeight: number;
}

export const ExportPanel = ({
  fabricCanvas,
  canvasWidth,
  canvasHeight,
}: ExportPanelProps) => {
  const [format, setFormat] = useState<'png' | 'jpeg' | 'pdf'>('png');
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('high');

  const getMultiplier = () => {
    switch (quality) {
      case 'low': return 1;
      case 'medium': return 2;
      case 'high': return 3;
      default: return 2;
    }
  };

  const exportCanvas = () => {
    if (!fabricCanvas) {
      toast.error("No canvas to export");
      return;
    }

    const multiplier = getMultiplier();
    
    // Temporarily hide selection and controls
    fabricCanvas.discardActiveObject();
    fabricCanvas.renderAll();

    try {
      if (format === 'pdf') {
        // Create PDF
        const pdf = new jsPDF({
          orientation: canvasWidth > canvasHeight ? 'landscape' : 'portrait',
          unit: 'px',
          format: [canvasWidth, canvasHeight]
        });

        const dataURL = fabricCanvas.toDataURL({
          format: 'image/jpeg',
          quality: 1,
          multiplier: multiplier,
        });

        pdf.addImage(dataURL, 'JPEG', 0, 0, canvasWidth, canvasHeight);
        pdf.save('business-card.pdf');
        toast.success("PDF exported successfully!");
      } else {
        // Create PNG/JPEG
        const dataURL = fabricCanvas.toDataURL({
          format: `image/${format}`,
          quality: format === 'jpeg' ? 0.9 : 1,
          multiplier: multiplier,
        });

        const link = document.createElement('a');
        link.download = `business-card.${format}`;
        link.href = dataURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success(`${format.toUpperCase()} exported successfully!`);
      }
    } catch (error) {
      toast.error("Failed to export canvas");
      console.error('Export error:', error);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-sm font-semibold text-panel-foreground mb-4 flex items-center gap-2">
        <Download className="w-4 h-4" />
        Export
      </h2>

      <div className="space-y-4">
        <div>
          <Label className="text-xs text-panel-foreground mb-2">Format</Label>
          <Select value={format} onValueChange={(value: 'png' | 'jpeg' | 'pdf') => setFormat(value)}>
            <SelectTrigger className="h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="png">
                <div className="flex items-center gap-2">
                  <FileImage className="w-4 h-4" />
                  PNG
                </div>
              </SelectItem>
              <SelectItem value="jpeg">
                <div className="flex items-center gap-2">
                  <FileImage className="w-4 h-4" />
                  JPEG
                </div>
              </SelectItem>
              <SelectItem value="pdf">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  PDF
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs text-panel-foreground mb-2">Quality</Label>
          <Select value={quality} onValueChange={(value: 'low' | 'medium' | 'high') => setQuality(value)}>
            <SelectTrigger className="h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low (1x)</SelectItem>
              <SelectItem value="medium">Medium (2x)</SelectItem>
              <SelectItem value="high">High (3x)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">
            Canvas: {canvasWidth} × {canvasHeight}px
          </div>
          <div className="text-xs text-muted-foreground">
            Export: {canvasWidth * getMultiplier()} × {canvasHeight * getMultiplier()}px
          </div>
        </div>

        <Button 
          onClick={exportCanvas}
          className="w-full"
          variant="default"
        >
          <Download className="w-4 h-4 mr-2" />
          Export {format.toUpperCase()}
        </Button>
      </div>
    </div>
  );
};