import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Loader2, Target, Eye, EyeOff, Upload } from 'lucide-react';

interface Zone {
  id: string;
  name: string;
  type: 'background' | 'logo' | 'text' | 'pattern';
  bounds: { x: number; y: number; width: number; height: number };
  mask: number[][];
  customizable: boolean;
  color?: string;
  suggestedColors?: string[];
}

interface ZoneDetectorProps {
  productImage: string; // Not used anymore, kept for compatibility
  onZonesDetected: (zones: Zone[]) => void;
  onZoneSelected: (zoneId: string | null) => void;
  selectedZoneId: string | null;
  detectedZones: Zone[];
}

declare global {
  interface Window {
    cv: any;
  }
}

export function ZoneDetector({
  productImage,
  onZonesDetected,
  onZoneSelected,
  selectedZoneId,
  detectedZones
}: ZoneDetectorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showZones, setShowZones] = useState(true);
  const [opencvReady, setOpencvReady] = useState(false);
  const [isCreatingZone, setIsCreatingZone] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  // Optional OpenCV overlay effects (non-blocking)
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://docs.opencv.org/4.8.0/opencv.js';
    script.async = true;
    script.onload = () => {
      try {
        window.cv.onRuntimeInitialized = () => setOpencvReady(true);
      } catch(_) {}
    };
    document.head.appendChild(script);
  }, []);

  // Handle image upload for zone detection
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Analyze uploaded image using local Mask R-CNN server
  const detectZonesFromUploadedImage = async () => {
    if (!uploadedImage) {
      console.log('No uploaded image available');
      return;
    }

    try {
      setIsLoading(true);
      const base64Image = uploadedImage.split(',')[1];
      const response = await fetch('http://localhost:5001/detect-zones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: base64Image })
      });

      if (!response.ok) throw new Error(`Detector error: ${response.status}`);
      const data = await response.json();

      const img = new Image();
      await new Promise<void>((resolve) => { img.onload = () => resolve(); img.src = uploadedImage; });
      const width = img.naturalWidth || 400;
      const height = img.naturalHeight || 400;

      const zones: Zone[] = (data.zones || []).map((z: any, index: number) => ({
        id: `det-zone-${index}`,
        name: z.name,
        type: z.type,
        bounds: {
          x: Math.round((z.position.x / 100) * width),
          y: Math.round((z.position.y / 100) * height),
          width: Math.round((z.position.width / 100) * width),
          height: Math.round((z.position.height / 100) * height),
        },
        mask: [],
        customizable: z.customizable ?? true,
        color: z.suggestedColors?.[0] || '#ffffff',
        suggestedColors: z.suggestedColors || ['#ffffff', '#000000', '#ff0000']
      }));

      onZonesDetected(zones);
      setIsLoading(false);
      
    } catch (error) {
      console.error('Local detector failed:', error);
      setIsLoading(false);
      // Fallback to basic color segmentation if local server not running
      try {
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) return;

        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = uploadedImage;
        });

        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        tempCtx.drawImage(img, 0, 0);

        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const zones = await analyzeImageForZones(imageData, tempCanvas.width, tempCanvas.height);
        
        onZonesDetected(zones);
      } catch (fallbackError) {
        console.error('Fallback analysis also failed:', fallbackError);
      }
    }
  };


  // Analyze image data for zones
  const analyzeImageForZones = async (imageData: ImageData, width: number, height: number): Promise<Zone[]> => {
    const zones: Zone[] = [];
    
    // Enhanced color-based zone detection for T-shirt and logo identification
    const data = imageData.data;
    const colorMap = new Map<string, { 
      count: number; 
      positions: { x: number; y: number }[]; 
      avgR: number; 
      avgG: number; 
      avgB: number;
    }>();
    
    // Sample every 5th pixel for better accuracy
    for (let y = 0; y < height; y += 5) {
      for (let x = 0; x < width; x += 5) {
        const index = (y * width + x) * 4;
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];
        const a = data[index + 3];
        
        // Skip transparent pixels
        if (a < 128) continue;
        
        // Create color key (round to nearest 15 for better grouping)
        const colorKey = `${Math.round(r/15)*15},${Math.round(g/15)*15},${Math.round(b/15)*15}`;
        
        if (!colorMap.has(colorKey)) {
          colorMap.set(colorKey, { count: 0, positions: [], avgR: 0, avgG: 0, avgB: 0 });
        }
        
        const colorData = colorMap.get(colorKey)!;
        colorData.count++;
        colorData.positions.push({ x, y });
        colorData.avgR += r;
        colorData.avgG += g;
        colorData.avgB += b;
      }
    }
    
    // Calculate average colors
    for (const [_, colorData] of colorMap.entries()) {
      colorData.avgR = Math.round(colorData.avgR / colorData.count);
      colorData.avgG = Math.round(colorData.avgG / colorData.count);
      colorData.avgB = Math.round(colorData.avgB / colorData.count);
    }
    
    // Find significant color regions
    const minPixels = (width * height) / 500; // 0.2% of image
    
    // Sort by count to prioritize dominant colors
    const sortedColors = Array.from(colorMap.entries())
      .filter(([_, data]) => data.count > minPixels)
      .sort(([_, a], [__, b]) => b.count - a.count);
    
    let productBodyDetected = false;
    let logoDetected = false;
    
    for (const [colorKey, colorData] of sortedColors) {
      if (colorData.positions.length === 0) continue;
      
      // Calculate bounding box for this color region
      const xs = colorData.positions.map(p => p.x);
      const ys = colorData.positions.map(p => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      
      const bounds = {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY
      };
      
      // Classify zone type based on size, position, and color
      const area = bounds.width * bounds.height;
      const aspectRatio = bounds.width / bounds.height;
      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + bounds.height / 2;
      const imageArea = width * height;
      
      let zoneType: Zone['type'] = 'background';
      let zoneName = 'Background Area';
      let customizable = true;
      
      // Check if this is a main product area (large area with product-like colors)
      const isProductColor = (colorData.avgR > 40 && colorData.avgR < 220) && 
                            (colorData.avgG > 40 && colorData.avgG < 220) && 
                            (colorData.avgB > 40 && colorData.avgB < 220);
      
      if (!productBodyDetected && area > imageArea * 0.3 && isProductColor && 
          centerY > height * 0.15 && centerY < height * 0.85 &&
          aspectRatio > 0.4 && aspectRatio < 2.5) {
        zoneType = 'background';
        zoneName = 'Product Body';
        customizable = true;
        productBodyDetected = true;
      }
      // Check if this is a logo (small, dark area, usually in upper portion)
      else if (!logoDetected && area < imageArea * 0.08 && 
               (colorData.avgR < 120 || colorData.avgG < 120 || colorData.avgB < 120) &&
               centerY < height * 0.7 && 
               aspectRatio > 0.2 && aspectRatio < 3) {
        zoneType = 'logo';
        zoneName = 'Logo Area';
        customizable = true;
        logoDetected = true;
      }
      // Check if this is text (elongated, medium size)
      else if (area < imageArea * 0.15 && area > imageArea * 0.01 && 
               (aspectRatio > 2.5 || aspectRatio < 0.4)) {
        zoneType = 'text';
        zoneName = 'Text Area';
        customizable = true;
      }
      // Skip very small areas
      else if (area < imageArea * 0.02) {
        continue;
      }
      // Everything else is background
      else {
        zoneType = 'background';
        zoneName = `Background Area ${zones.length + 1}`;
        customizable = true;
      }
      
      const color = `rgb(${colorData.avgR}, ${colorData.avgG}, ${colorData.avgB})`;
      
      zones.push({
        id: `zone-${colorKey.replace(/,/g, '-')}`,
        name: zoneName,
        type: zoneType,
        bounds,
        mask: [],
        customizable,
        color
      });
    }
    
    // If no specific zones detected, create default zones
    if (zones.length === 0) {
      zones.push({
        id: 'zone-default-product',
        name: 'Product Body',
        type: 'background',
        bounds: { x: width * 0.1, y: height * 0.1, width: width * 0.8, height: height * 0.8 },
        mask: [],
        customizable: true,
        color: '#ffffff'
      });
    }
    
    // Ensure we have at least a main product zone
    if (!productBodyDetected && zones.length > 0) {
      // Find the largest zone and make it the main product area
      const largestZone = zones.reduce((prev, current) => 
        (current.bounds.width * current.bounds.height) > (prev.bounds.width * prev.bounds.height) ? current : prev
      );
      if (largestZone) {
        largestZone.name = 'Product Body';
        largestZone.type = 'background';
      }
    }
    
    return zones;
  };

  // Detect zones using OpenCV
  const detectZones = async () => {
    if (!opencvReady || !canvasRef.current) {
      console.log('OpenCV not ready or canvas not available');
      return;
    }

    try {
      setIsLoading(true);
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Load the product image
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = productImage;
      });

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Convert canvas to OpenCV Mat
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const src = window.cv.matFromImageData(imageData);
      const gray = new window.cv.Mat();
      const hsv = new window.cv.Mat();
      const mask = new window.cv.Mat();
      const contours = new window.cv.MatVector();
      const hierarchy = new window.cv.Mat();

      // Convert to grayscale
      window.cv.cvtColor(src, gray, window.cv.COLOR_RGBA2GRAY);

      // Convert to HSV for better color detection
      window.cv.cvtColor(src, hsv, window.cv.COLOR_RGBA2RGB);
      window.cv.cvtColor(hsv, hsv, window.cv.COLOR_RGB2HSV);

      const zones: Zone[] = [];
      const minArea = (canvas.width * canvas.height) * 0.005; // 0.5% of image area

      // Detect different color regions (logos, text, etc.)
      const colorRanges = [
        { name: 'Orange Logo', lower: [10, 100, 100], upper: [25, 255, 255], type: 'logo' as const },
        { name: 'Red Elements', lower: [0, 100, 100], upper: [10, 255, 255], type: 'logo' as const },
        { name: 'Blue Elements', lower: [100, 100, 100], upper: [130, 255, 255], type: 'text' as const },
        { name: 'Green Elements', lower: [40, 100, 100], upper: [80, 255, 255], type: 'logo' as const },
        { name: 'Dark Elements', lower: [0, 0, 0], upper: [180, 255, 50], type: 'text' as const }
      ];

      for (const colorRange of colorRanges) {
        const lower = new window.cv.Mat(1, 3, window.cv.CV_8UC1, new Uint8Array(colorRange.lower));
        const upper = new window.cv.Mat(1, 3, window.cv.CV_8UC1, new Uint8Array(colorRange.upper));
        
        window.cv.inRange(hsv, lower, upper, mask);
        
        // Find contours for this color
        window.cv.findContours(mask, contours, hierarchy, window.cv.RETR_EXTERNAL, window.cv.CHAIN_APPROX_SIMPLE);
        
        for (let i = 0; i < contours.size(); i++) {
          const contour = contours.get(i);
          const area = window.cv.contourArea(contour);
          
          if (area > minArea) {
            const rect = window.cv.boundingRect(contour);
            const aspectRatio = rect.width / rect.height;
            
            // Classify zone type
            let zoneType = colorRange.type;
            let zoneName = colorRange.name;
            let customizable = true;

            // Adjust classification based on size and position
            if (area < minArea * 5 && (rect.width < canvas.width * 0.3 && rect.height < canvas.height * 0.3)) {
              zoneType = 'logo';
              zoneName = `${colorRange.name} (Logo)`;
              customizable = true; // Allow logo customization
            } else if (aspectRatio > 2 || aspectRatio < 0.5) {
              zoneType = 'text';
              zoneName = `${colorRange.name} (Text)`;
            } else {
              zoneType = 'background';
              zoneName = `${colorRange.name} (Background)`;
            }

            // Create mask for this zone
            const zoneMask = new window.cv.Mat.zeros(gray.rows, gray.cols, window.cv.CV_8UC1);
            window.cv.drawContours(zoneMask, contours, i, new window.cv.Scalar(255), -1);
            
            // Convert mask to 2D array
            const maskData = new Uint8Array(zoneMask.data);
            const mask2D: number[][] = [];
            for (let y = 0; y < zoneMask.rows; y++) {
              const row: number[] = [];
              for (let x = 0; x < zoneMask.cols; x++) {
                row.push(maskData[y * zoneMask.cols + x]);
              }
              mask2D.push(row);
            }

            zones.push({
              id: `zone-${colorRange.name.toLowerCase().replace(/\s+/g, '-')}-${i}`,
              name: zoneName,
              type: zoneType,
              bounds: {
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height
              },
              mask: mask2D,
              customizable
            });

            contour.delete();
            zoneMask.delete();
          }
        }
        
        lower.delete();
        upper.delete();
      }

      // If no specific zones detected, create a default background zone
      if (zones.length === 0) {
        zones.push({
          id: 'zone-default',
          name: 'Full Product',
          type: 'background',
          bounds: { x: 0, y: 0, width: canvas.width, height: canvas.height },
          mask: Array(canvas.height).fill(null).map(() => Array(canvas.width).fill(255)),
          customizable: true
        });
      }

      // Clean up OpenCV objects
      src.delete();
      gray.delete();
      hsv.delete();
      mask.delete();
      contours.delete();
      hierarchy.delete();

      console.log('Detected zones:', zones);
      onZonesDetected(zones);
      setIsLoading(false);
    } catch (error) {
      console.error('Zone detection failed:', error);
      setIsLoading(false);
    }
  };

  // Draw zones on canvas
  const drawZones = () => {
    if (!canvasRef.current || !showZones) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Only use uploaded image
    if (!uploadedImage) {
      console.log('No uploaded image available for zone visualization');
      return;
    }
    const imageToUse = uploadedImage;
    
    // Load and draw the image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Set canvas size to match image
      canvas.width = img.width;
      canvas.height = img.height;
      
      ctx.drawImage(img, 0, 0);
      
      // Draw zone overlays
      detectedZones.forEach((zone) => {
        const isSelected = zone.id === selectedZoneId;
        const alpha = isSelected ? 0.3 : 0.1;
        
        // Set color based on zone type
        let color = 'rgba(0, 255, 0, ' + alpha + ')'; // Green for background
        if (zone.type === 'logo') color = 'rgba(255, 0, 0, ' + alpha + ')'; // Red for logo
        if (zone.type === 'text') color = 'rgba(0, 0, 255, ' + alpha + ')'; // Blue for text
        
        ctx.fillStyle = color;
        ctx.fillRect(zone.bounds.x, zone.bounds.y, zone.bounds.width, zone.bounds.height);
        
        // Draw border
        ctx.strokeStyle = isSelected ? '#ff0000' : '#ffffff';
        ctx.lineWidth = isSelected ? 3 : 1;
        ctx.strokeRect(zone.bounds.x, zone.bounds.y, zone.bounds.width, zone.bounds.height);
        
        // Draw zone label
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.fillText(zone.name, zone.bounds.x + 5, zone.bounds.y + 15);
      });
    };
    img.src = imageToUse;
  };

  useEffect(() => {
    if (detectedZones.length > 0) {
      drawZones();
    }
  }, [detectedZones, selectedZoneId, showZones, productImage]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            AI Zone Detection
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowZones(!showZones)}
            >
              {showZones ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              size="sm"
              onClick={detectZones}
              disabled={!opencvReady || isLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
              {isLoading ? 'Detecting...' : 'Detect Zones'}
            </Button>
            {uploadedImage && (
              <Button
                size="sm"
                variant="outline"
                onClick={detectZonesFromUploadedImage}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
                {isLoading ? 'AI Analyzing...' : 'Analyze with Gemini AI'}
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Image Upload Section */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Upload Product Image for Zone Detection</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
              {uploadedImage ? (
                <div className="space-y-2">
                  <img 
                    src={uploadedImage} 
                    alt="Uploaded product" 
                    className="w-full max-w-xs mx-auto rounded border"
                  />
                  <div className="flex gap-2 justify-center">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => uploadRef.current?.click()}
                    >
                      Change Image
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setUploadedImage(null)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Upload a product image to detect customizable zones
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => uploadRef.current?.click()}
                  >
                    Choose Image
                  </Button>
                </div>
              )}
              <input
                ref={uploadRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Zone Preview Canvas */}
          <canvas
            ref={canvasRef}
            className="w-full max-w-md mx-auto border rounded-lg cursor-crosshair"
            onClick={(e) => {
              if (!canvasRef.current) return;
              
              const rect = canvasRef.current.getBoundingClientRect();
              const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
              const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
              
              // Find clicked zone
              const clickedZone = detectedZones.find(zone => 
                x >= zone.bounds.x && x <= zone.bounds.x + zone.bounds.width &&
                y >= zone.bounds.y && y <= zone.bounds.y + zone.bounds.height
              );
              
              onZoneSelected(clickedZone?.id || null);
            }}
          />
          
          {detectedZones.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium">Detected Zones:</h4>
              <div className="grid grid-cols-1 gap-2">
                {detectedZones.map((zone) => (
                  <div
                    key={zone.id}
                    className={`p-2 rounded border cursor-pointer transition-colors ${
                      zone.id === selectedZoneId
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => onZoneSelected(zone.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: zone.type === 'logo' ? '#ef4444' : 
                                           zone.type === 'text' ? '#3b82f6' : '#10b981'
                          }}
                        />
                        <span className="font-medium">{zone.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <Badge variant={zone.customizable ? 'default' : 'secondary'}>
                          {zone.customizable ? 'Customizable' : 'Fixed'}
                        </Badge>
                        <Badge variant="outline">
                          {zone.type}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {!opencvReady && !isLoading && (
            <div className="text-center text-muted-foreground space-y-2">
              <p>Loading OpenCV.js for AI zone detection...</p>
              <p className="text-sm">Use "Analyze Live Preview" to detect zones from your current design</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}