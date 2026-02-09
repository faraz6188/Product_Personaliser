import { useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Download, 
  Share, 
  ShoppingCart, 
  Upload,
  Type,
  Palette,
  Shirt,
  RotateCcw,
  Plus,
  Trash2,
  Edit3,
  Move,
  Target,
  Layers
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useParams, useNavigate } from "react-router-dom";
// Product images
import artImage from "@/images/art.png";
import laptopImage from "@/images/laptop.png";
import mugImage from "@/images/mug.png";
import phonecaseImage from "@/images/phonecasepng.png";
import totebagImage from "@/images/totebag.png";
import tshirtImage from "@/images/tshirt.png";


interface DesignObject {
  id: string;
  type: 'text' | 'image';
  content: string; // text content or image data URL
  position: { x: number; y: number };
  fontSize?: number;
  textColor?: string;
  imageSize?: number;
  zIndex: number;
  zoneId?: string;
}

interface CustomizationState {
  productColor: string;
  productType: string;
  objects: DesignObject[];
  selectedObjectId: string | null;
}

interface ZoneRect {
  x: number; // percent (0-100)
  y: number; // percent (0-100)
  width: number; // percent (0-100)
  height: number; // percent (0-100)
}

interface Zone {
  id: string;
  name: string;
  rect: ZoneRect;
}

const productTypes = [
  { id: "art", name: "Art Print", image: artImage, basePrice: 19.99 },
  { id: "laptop", name: "Laptop Sticker", image: laptopImage, basePrice: 12.99 },
  { id: "mug", name: "Coffee Mug", image: mugImage, basePrice: 15.99 },
  { id: "phonecase", name: "Phone Case", image: phonecaseImage, basePrice: 24.99 },
  { id: "totebag", name: "Tote Bag", image: totebagImage, basePrice: 18.99 },
  { id: "tshirt", name: "T-Shirt", image: tshirtImage, basePrice: 29.99 },
];

const colors = [
  { name: "White", value: "#FFFFFF" },
  { name: "Black", value: "#000000" },
  { name: "Red", value: "#EF4444" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Green", value: "#10B981" },
  { name: "Yellow", value: "#F59E0B" },
  { name: "Purple", value: "#8B5CF6" },
  { name: "Pink", value: "#EC4899" },
  { name: "Gray", value: "#6B7280" },
  { name: "Orange", value: "#F97316" },
];

const textColors = [
  "#000000", "#FFFFFF", "#EF4444", "#3B82F6", "#10B981", 
  "#F59E0B", "#8B5CF6", "#EC4899", "#6B7280", "#F97316"
];

export default function Customizer() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { productId } = useParams();
  const navigate = useNavigate();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareImageUrl, setShareImageUrl] = useState<string>("");
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [isSelectingZone, setIsSelectingZone] = useState(false);
  const selectionStartRef = useRef<{ x: number; y: number } | null>(null);
  const [selectionRect, setSelectionRect] = useState<ZoneRect | null>(null);
  
  const [customization, setCustomization] = useState<CustomizationState>({
    productColor: "#FFFFFF",
    productType: (productId as string) || "tshirt",
    objects: [
      {
        id: "text-1",
        type: "text",
        content: "Your Text Here",
        position: { x: 50, y: 40 },
        fontSize: 24,
        textColor: "#000000",
        zIndex: 1
      }
    ],
    selectedObjectId: "text-1"
  });

  const currentProduct = productTypes.find(p => p.id === customization.productType) || productTypes[5]; // Default to tshirt
  const basePrice = currentProduct.basePrice;
  const textObjects = customization.objects.filter(obj => obj.type === 'text');
  const imageObjects = customization.objects.filter(obj => obj.type === 'image');
  const textPrice = textObjects.length * 5.00;
  const imagePrice = imageObjects.length * 8.00;
  const totalPrice = basePrice + textPrice + imagePrice;

  const selectedObject = customization.objects.find(obj => obj.id === customization.selectedObjectId);

  // Preload base product image for canvas operations
  const baseImageElement = useMemo(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = currentProduct.image as string;
    return img;
  }, [currentProduct.image]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        // Place new image either centered or inside selected zone center
        const targetZone = zones.find(z => z.id === selectedZoneId) || null;
        const defaultPos = targetZone
          ? { x: targetZone.rect.x + targetZone.rect.width / 2, y: targetZone.rect.y + targetZone.rect.height / 2 }
          : { x: 30, y: 60 };
        const newImageObject: DesignObject = {
          id: `image-${Date.now()}`,
          type: 'image',
          content: e.target?.result as string,
          position: defaultPos,
          imageSize: 80,
          zIndex: Math.max(...customization.objects.map(obj => obj.zIndex), 0) + 1,
          zoneId: targetZone ? targetZone.id : undefined
        };
        
        setCustomization(prev => ({
          ...prev,
          objects: [...prev.objects, newImageObject],
          selectedObjectId: newImageObject.id
        }));
        
        toast({
          title: "Image uploaded",
          description: "Your image has been added to the design",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const addTextObject = () => {
    const targetZone = zones.find(z => z.id === selectedZoneId) || null;
    const defaultPos = targetZone
      ? { x: targetZone.rect.x + targetZone.rect.width / 2, y: targetZone.rect.y + targetZone.rect.height / 2 }
      : { x: 50, y: 50 };
    const newTextObject: DesignObject = {
      id: `text-${Date.now()}`,
      type: 'text',
      content: "New Text",
      position: defaultPos,
      fontSize: 24,
      textColor: "#000000",
      zIndex: Math.max(...customization.objects.map(obj => obj.zIndex), 0) + 1,
      zoneId: targetZone ? targetZone.id : undefined
    };
    
    setCustomization(prev => ({
      ...prev,
      objects: [...prev.objects, newTextObject],
      selectedObjectId: newTextObject.id
    }));
    
    toast({
      title: "Text added",
      description: "New text object has been added",
    });
  };

  const deleteObject = (objectId: string) => {
    setCustomization(prev => ({
      ...prev,
      objects: prev.objects.filter(obj => obj.id !== objectId),
      selectedObjectId: prev.selectedObjectId === objectId ? null : prev.selectedObjectId
    }));
    
    toast({
      title: "Object deleted",
      description: "The selected object has been removed",
    });
  };

  const updateObject = (objectId: string, updates: Partial<DesignObject>) => {
    setCustomization(prev => ({
      ...prev,
      objects: prev.objects.map(obj => {
        if (obj.id !== objectId) return obj;
        const merged: DesignObject = { ...obj, ...updates };
        if (merged.zoneId) {
          const z = zones.find(zn => zn.id === merged.zoneId);
          if (z) {
            const minX = z.rect.x;
            const maxX = z.rect.x + z.rect.width;
            const minY = z.rect.y;
            const maxY = z.rect.y + z.rect.height;
            const clampedX = Math.min(Math.max(merged.position.x, minX), maxX);
            const clampedY = Math.min(Math.max(merged.position.y, minY), maxY);
            merged.position = { x: clampedX, y: clampedY };
          }
        }
        return merged;
      })
    }));
  };


  const handleReset = () => {
    setCustomization({
      productColor: "#FFFFFF",
      productType: customization.productType,
      objects: [
        {
          id: "text-1",
          type: "text",
          content: "Your Text Here",
      position: { x: 50, y: 40 },
          fontSize: 24,
          textColor: "#000000",
          zIndex: 1
        }
      ],
      selectedObjectId: "text-1"
    });
    setZones([]);
    setSelectedZoneId(null);
    setIsSelectingZone(false);
    setSelectionRect(null);
    toast({
      title: "Design reset",
      description: "All customizations have been cleared",
    });
  };

  const beginZoneSelection = () => {
    setIsSelectingZone(true);
    setSelectedZoneId(null);
    setSelectionRect(null);
  };

  const onPreviewMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isSelectingZone || !previewContainerRef.current) return;
    const bounds = previewContainerRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - bounds.left) / bounds.width) * 100;
    const yPct = ((e.clientY - bounds.top) / bounds.height) * 100;
    selectionStartRef.current = { x: xPct, y: yPct };
    setSelectionRect({ x: xPct, y: yPct, width: 0, height: 0 });
  };

  const onPreviewMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isSelectingZone || !previewContainerRef.current || !selectionStartRef.current) return;
    const bounds = previewContainerRef.current.getBoundingClientRect();
    const currX = ((e.clientX - bounds.left) / bounds.width) * 100;
    const currY = ((e.clientY - bounds.top) / bounds.height) * 100;
    const start = selectionStartRef.current;
    const x = Math.min(start.x, currX);
    const y = Math.min(start.y, currY);
    const width = Math.abs(currX - start.x);
    const height = Math.abs(currY - start.y);
    setSelectionRect({ x, y, width, height });
  };

  const onPreviewMouseUp = () => {
    if (!isSelectingZone || !selectionStartRef.current || !selectionRect) return;
    const minSize = 2; // percent
    if (selectionRect.width >= minSize && selectionRect.height >= minSize) {
      const newZone: Zone = {
        id: `zone-${Date.now()}`,
        name: `Zone ${zones.length + 1}`,
        rect: selectionRect
      };
      setZones(prev => [...prev, newZone]);
      setSelectedZoneId(newZone.id);
      toast({ title: "Zone created", description: `${newZone.name} added` });
    }
    setIsSelectingZone(false);
    setSelectionRect(null);
    selectionStartRef.current = null;
  };

  const deleteZone = (zoneId: string) => {
    setZones(prev => prev.filter(z => z.id !== zoneId));
    if (selectedZoneId === zoneId) setSelectedZoneId(null);
    setCustomization(prev => ({
      ...prev,
      objects: prev.objects.map(o => (o.zoneId === zoneId ? { ...o, zoneId: undefined } : o))
    }));
  };

  const detectZonesLocal = async () => {
    try {
      // Convert current product image to base64
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = currentProduct.image as string;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load product image'));
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1024;
      canvas.height = img.naturalHeight || 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context missing');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      const base64 = dataUrl.split(',')[1];

      const res = await fetch('http://localhost:5001/detect-zones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: base64 })
      });
      if (!res.ok) throw new Error(`Detector offline (${res.status})`);
      const data = await res.json();
      const newZones: Zone[] = (data.zones || []).map((z: any, i: number) => ({
        id: `zone-${Date.now()}-${i}`,
        name: z.name || `Zone ${i+1}`,
        rect: {
          x: z.position.x,
          y: z.position.y,
          width: z.position.width,
          height: z.position.height,
        },
      }));
      setZones(newZones);
      setSelectedZoneId(newZones[0]?.id || null);
      toast({ title: 'Zones detected', description: `${newZones.length} zones added` });
    } catch (e: any) {
      toast({ title: 'Detector not available', description: e?.message || 'Start local detector and try again.' });
    }
  };

  const handleAddToCart = () => {
    toast({
      title: "Added to cart!",
      description: `Custom ${currentProduct.name} - $${totalPrice.toFixed(2)}`,
    });
  };

  const composeDesignToDataUrl = async (): Promise<string> => {
    const canvasSize = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    // Wait for base image to be ready
    await new Promise<void>((resolve) => {
      if (baseImageElement.complete) return resolve();
      baseImageElement.onload = () => resolve();
      baseImageElement.onerror = () => resolve();
    });

    // Draw base product image centered (contain)
    const img = baseImageElement;
    const scale = Math.min(canvasSize / img.width, canvasSize / img.height);
    const drawWidth = img.width * scale;
    const drawHeight = img.height * scale;
    const dx = (canvasSize - drawWidth) / 2;
    const dy = (canvasSize - drawHeight) / 2;
    ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

    // Apply product color overlay
    if (customization.productColor !== "#FFFFFF") {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = customization.productColor;
      ctx.fillRect(0, 0, canvasSize, canvasSize);
      ctx.globalCompositeOperation = "source-over";
    }

    // Sort objects by zIndex and draw them
    const sortedObjects = [...customization.objects].sort((a, b) => a.zIndex - b.zIndex);
    
    for (const obj of sortedObjects) {
      if (obj.type === 'text') {
        ctx.font = `bold ${obj.fontSize || 24}px system-ui, -apple-system, Segoe UI, Roboto`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const textX = (obj.position.x / 100) * canvasSize;
        const textY = (obj.position.y / 100) * canvasSize;
        
        if (obj.textColor === "#FFFFFF") {
          ctx.shadowColor = "rgba(0,0,0,0.5)";
        } else {
          ctx.shadowColor = "rgba(255,255,255,0.5)";
        }
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        ctx.fillStyle = obj.textColor || "#000000";
        ctx.fillText(obj.content, textX, textY);
        ctx.shadowBlur = 0;
      } else if (obj.type === 'image') {
        const overlayImg = new Image();
        overlayImg.crossOrigin = "anonymous";
        overlayImg.src = obj.content;
        await new Promise<void>((resolve) => {
          if (overlayImg.complete) return resolve();
          overlayImg.onload = () => resolve();
          overlayImg.onerror = () => resolve();
        });
        const centerX = (obj.position.x / 100) * canvasSize;
        const centerY = (obj.position.y / 100) * canvasSize;
        const size = (obj.imageSize || 80) * (canvasSize / 400); // scale relative to preview
        ctx.drawImage(
          overlayImg,
          centerX - size / 2,
          centerY - size / 2,
          size,
          size
        );
      }
    }

    return canvas.toDataURL("image/png");
  };

  const handleDownload = async () => {
    const dataUrl = await composeDesignToDataUrl();
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${currentProduct.id}-custom.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast({ title: "Download started", description: "Your customized image is being downloaded." });
  };

  const openShare = async () => {
    const dataUrl = await composeDesignToDataUrl();
    setShareImageUrl(dataUrl);
    setIsShareOpen(true);
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareImageUrl);
      toast({ title: "Copied", description: "Share link copied to clipboard." });
    } catch (_) {
      /* noop */
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")}> 
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <h1 className="text-lg font-semibold">{currentProduct.name}</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={openShare}>
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Preview Area */}
          <div className="lg:col-span-2">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shirt className="h-5 w-5 mr-2" />
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-square max-w-md mx-auto">
                  {/* Light grey background block that stays constant */}
                  <div
                    ref={previewContainerRef}
                    className="w-full h-full rounded-lg overflow-hidden relative bg-neutral-100"
                    onMouseDown={onPreviewMouseDown}
                    onMouseMove={onPreviewMouseMove}
                    onMouseUp={onPreviewMouseUp}
                  >
                    {/* Base product PNG */}
                    <img
                      src={currentProduct.image}
                      alt={currentProduct.name}
                      className="absolute inset-0 w-full h-full object-contain select-none"
                      draggable={false}
                    />
                    {/* Product color overlay */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: customization.productColor,
                        opacity: customization.productColor === '#FFFFFF' ? 0 : 1,
                        WebkitMaskImage: `url(${currentProduct.image})`,
                        maskImage: `url(${currentProduct.image})`,
                        WebkitMaskRepeat: 'no-repeat',
                        maskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center',
                        maskPosition: 'center',
                        WebkitMaskSize: 'contain',
                        maskSize: 'contain',
                      }}
                    />
                    
                    {/* Zone overlays */}
                    {zones.map((z) => (
                      <div
                        key={z.id}
                        className={`absolute border ${selectedZoneId === z.id ? 'border-blue-600' : 'border-blue-400'} bg-blue-500/10`}
                        style={{
                          left: `${z.rect.x}%`,
                          top: `${z.rect.y}%`,
                          width: `${z.rect.width}%`,
                          height: `${z.rect.height}%`,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedZoneId(z.id);
                        }}
                      />
                    ))}

                    {/* Selection rectangle (while dragging) */}
                    {isSelectingZone && selectionRect && (
                      <div
                        className="absolute border-2 border-dashed border-blue-500 bg-blue-400/10"
                        style={{
                          left: `${selectionRect.x}%`,
                          top: `${selectionRect.y}%`,
                          width: `${selectionRect.width}%`,
                          height: `${selectionRect.height}%`,
                        }}
                      />
                    )}

                    {/* Render all objects */}
                    {customization.objects
                      .sort((a, b) => a.zIndex - b.zIndex)
                      .map((obj) => (
                        <div key={obj.id}>
                          {obj.type === 'text' && (
                            <div
                              className={`absolute pointer-events-none select-none font-bold text-center ${
                                obj.id === customization.selectedObjectId ? 'ring-2 ring-blue-500' : ''
                              }`}
                        style={{
                                left: `${obj.position.x}%`,
                                top: `${obj.position.y}%`,
                          transform: 'translate(-50%, -50%)',
                                fontSize: `${obj.fontSize || 24}px`,
                                color: obj.textColor || "#000000",
                                textShadow: obj.textColor === "#FFFFFF" ? "1px 1px 2px rgba(0,0,0,0.5)" : "1px 1px 2px rgba(255,255,255,0.5)",
                          whiteSpace: 'nowrap',
                                zIndex: obj.zIndex + 10,
                        }}
                      >
                              {obj.content}
                      </div>
                    )}
                    
                          {obj.type === 'image' && (
                      <div
                              className={`absolute ${
                                obj.id === customization.selectedObjectId ? 'ring-2 ring-blue-500' : ''
                              }`}
                        style={{
                                left: `${obj.position.x}%`,
                                top: `${obj.position.y}%`,
                          transform: 'translate(-50%, -50%)',
                                width: `${obj.imageSize || 80}px`,
                                height: `${obj.imageSize || 80}px`,
                                zIndex: obj.zIndex + 10,
                        }}
                      >
                        <img 
                                src={obj.content} 
                          alt="Custom" 
                          className="w-full h-full object-cover rounded"
                        />
                      </div>
                    )}
                        </div>
                      ))}
                    {/* Preview overlay controls */}
                    <div className="absolute left-2 top-2 flex gap-2" style={{ zIndex: 1000 }}>
                      <Button size="sm" variant="secondary" onClick={beginZoneSelection} className={isSelectingZone ? 'bg-blue-600 text-white' : ''}>
                        <Target className="h-4 w-4 mr-1" /> Select Zone
                      </Button>
                      {zones.length > 0 && (
                        <Badge variant="secondary" className="flex items-center">
                          <Layers className="h-3 w-3 mr-1" /> {zones.length} zones
                        </Badge>
                      )}
                    </div>
                    {/* Cursor hint */}
                    {isSelectingZone && (
                      <div className="absolute inset-0" style={{ cursor: 'crosshair', zIndex: 999 }} />
                    )}
                  </div>
                </div>
                
                {/* Position Controls */}
                {selectedObject && (
                <div className="mt-6 space-y-4">
                    <Label className="text-sm font-medium">
                      {selectedObject.type === 'text' ? 'Text' : 'Image'} Position
                    </Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Horizontal</Label>
                      <Slider
                          value={[selectedObject.position.x]}
                        onValueChange={([value]) => 
                            updateObject(selectedObject.id, {
                              position: { ...selectedObject.position, x: value }
                            })
                        }
                        max={100}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Vertical</Label>
                      <Slider
                          value={[selectedObject.position.y]}
                        onValueChange={([value]) => 
                            updateObject(selectedObject.id, {
                              position: { ...selectedObject.position, y: value }
                            })
                        }
                        max={100}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                  </div>
                </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Customization Panel */}
          <div className="space-y-6">
            {/* Customization Options */}
            <Card>
              <CardHeader>
                <CardTitle>Customize Your Product</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="objects" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="objects">
                      <Type className="h-4 w-4 mr-2" />
                      Objects
                    </TabsTrigger>
                    <TabsTrigger value="colors">
                      <Palette className="h-4 w-4 mr-2" />
                      Colors
                    </TabsTrigger>
                    <TabsTrigger value="zones">
                      <Layers className="h-4 w-4 mr-2" />
                      Zones
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="objects" className="space-y-4">
                    {/* Objects List */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Design Objects</h4>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={addTextObject}>
                            <Plus className="h-4 w-4 mr-1" />
                            Text
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                            <Plus className="h-4 w-4 mr-1" />
                            Image
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {customization.objects.map((obj, index) => (
                          <div
                            key={obj.id}
                            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                              obj.id === customization.selectedObjectId
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => setCustomization(prev => ({ ...prev, selectedObjectId: obj.id }))}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {obj.type === 'text' ? (
                                  <Type className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <Upload className="h-4 w-4 text-muted-foreground" />
                                )}
                                <div>
                                  <div className="font-medium">
                                    {obj.type === 'text' ? 'Text' : 'Image'} #{index + 1}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {obj.type === 'text' ? obj.content : 'Custom Image'}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteObject(obj.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                  
                  
                  <TabsContent value="colors" className="space-y-4">
                    {/* Product Color */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Palette className="h-4 w-4" />
                        <span className="font-medium">Product Color</span>
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {colors.map((color) => (
                          <button
                            key={color.value}
                            className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${
                              customization.productColor === color.value 
                                ? 'border-primary ring-2 ring-primary/20' 
                                : 'border-border'
                            }`}
                            style={{ backgroundColor: color.value }}
                            onClick={() => 
                              setCustomization(prev => ({
                                ...prev,
                                productColor: color.value
                              }))
                            }
                            title={color.name}
                          />
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="zones" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Zones</h4>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={detectZonesLocal}>
                          Detect Zones
                        </Button>
                        <Button size="sm" variant="outline" onClick={beginZoneSelection}>
                          <Target className="h-4 w-4 mr-1" /> New Zone
                        </Button>
                        {zones.length > 0 && (
                          <Button size="sm" variant="ghost" onClick={() => { setZones([]); setSelectedZoneId(null); }}>
                            <Trash2 className="h-4 w-4 mr-1" /> Clear All
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      {zones.length === 0 && (
                        <div className="text-sm text-muted-foreground">No zones yet. Click New Zone, then drag on the preview.</div>
                      )}
                      {zones.map((z) => (
                        <div
                          key={z.id}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            z.id === selectedZoneId ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => setSelectedZoneId(z.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{z.name}</div>
                              <div className="text-xs text-muted-foreground">{`${z.rect.x.toFixed(1)}%, ${z.rect.y.toFixed(1)}% • ${z.rect.width.toFixed(1)}% × ${z.rect.height.toFixed(1)}%`}</div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); deleteZone(z.id); }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Product Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{currentProduct.name}</h3>
                    <p className="text-muted-foreground">High quality and perfect for customization</p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-primary">
                      ${totalPrice.toFixed(2)}
                    </span>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div>Base: ${basePrice.toFixed(2)}</div>
                      {textPrice > 0 && <div>Text: +${textPrice.toFixed(2)}</div>}
                      {imagePrice > 0 && <div>Image: +${imagePrice.toFixed(2)}</div>}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Selected Object Properties */}
            {selectedObject && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Edit3 className="h-4 w-4" />
                    Edit {selectedObject.type === 'text' ? 'Text' : 'Image'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedObject.type === 'text' && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="customText">Text Content</Label>
                        <Input
                          id="customText"
                          value={selectedObject.content}
                          onChange={(e) => 
                            updateObject(selectedObject.id, { content: e.target.value })
                          }
                          placeholder="Enter your text"
                          className="mt-2"
                        />
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium mb-3 block">
                          Font Size: {selectedObject.fontSize || 24}px
                        </Label>
                        <Slider
                          value={[selectedObject.fontSize || 24]}
                          onValueChange={([value]) => 
                            updateObject(selectedObject.id, { fontSize: value })
                          }
                          min={12}
                          max={48}
                          step={1}
                        />
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium mb-3 block">Text Color</Label>
                        <div className="grid grid-cols-5 gap-2">
                          {textColors.map((color) => (
                            <button
                              key={color}
                              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                                selectedObject.textColor === color 
                                  ? 'border-primary ring-2 ring-primary/20' 
                                  : 'border-border'
                              }`}
                              style={{ backgroundColor: color }}
                              onClick={() => 
                                updateObject(selectedObject.id, { textColor: color })
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedObject.type === 'image' && (
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium mb-3 block">
                          Image Size: {selectedObject.imageSize || 80}px
                        </Label>
                        <Slider
                          value={[selectedObject.imageSize || 80]}
                          onValueChange={([value]) => 
                            updateObject(selectedObject.id, { imageSize: value })
                          }
                          min={40}
                          max={200}
                          step={5}
                        />
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>Small (40px)</span>
                          <span>Large (200px)</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button 
                    onClick={handleReset}
                    variant="outline" 
                    className="w-full"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset Design
                  </Button>
                  
                  <Button 
                    onClick={handleAddToCart}
                    className="w-full bg-gradient-primary hover:shadow-glow"
                    size="lg"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart - ${totalPrice.toFixed(2)}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>
    <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Your Design</DialogTitle>
          <DialogDescription>
            Copy a link or share your customized {currentProduct.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {shareImageUrl && (
            <img src={shareImageUrl} alt="Share preview" className="w-full rounded-md border" />
          )}
          <div className="flex items-center gap-2">
            <Input readOnly value={shareImageUrl} className="flex-1" />
            <Button variant="outline" onClick={copyShareLink}>Copy</Button>
          </div>
          <div className="flex gap-2">
            <Button className="bg-[#1877F2] hover:bg-[#1877F2]/90 text-white" onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareImageUrl)}`, "_blank")}>Facebook</Button>
            <Button className="bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white" onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out my custom design!')}&url=${encodeURIComponent(shareImageUrl)}`, "_blank")}>Twitter</Button>
            <Button variant="secondary" onClick={() => window.location.href = `mailto:?subject=${encodeURIComponent('My Custom Design')}&body=${encodeURIComponent(shareImageUrl)}`}>Email</Button>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => setIsShareOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </div>
  );
}