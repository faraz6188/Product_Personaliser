import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ZoneDetector } from "@/components/ZoneDetector";
import { 
  ArrowLeft, 
  Target,
  Upload,
  Brain,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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

export default function AIZoneDetection() {
  const navigate = useNavigate();
  const [detectedZones, setDetectedZones] = useState<Zone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  const handleZonesDetected = (zones: Zone[]) => {
    setDetectedZones(zones);
  };

  const handleZoneSelected = (zoneId: string | null) => {
    setSelectedZoneId(zoneId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">AI Zone Detection</h1>
            <Badge variant="secondary" className="ml-2">
              <Sparkles className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">AI Zone Detection</h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Upload any product image and let Gemini AI automatically detect customizable zones. 
              Perfect for identifying logos, text areas, and background regions for precise personalization.
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <Upload className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Upload Any Image</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload any product image - T-shirts, mugs, phone cases, or any custom product design.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <Brain className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">AI Analysis</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Gemini AI analyzes the image to identify logos, text areas, and background regions automatically.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <Target className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Zone Detection</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Get precise zone boundaries for each customizable area with visual overlays and labels.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Zone Detector */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                AI Zone Detection Tool
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ZoneDetector
                productImage="" // Empty since we only work with uploaded images
                onZonesDetected={handleZonesDetected}
                onZoneSelected={handleZoneSelected}
                selectedZoneId={selectedZoneId}
                detectedZones={detectedZones}
              />
            </CardContent>
          </Card>

          {/* Results Summary */}
          {detectedZones.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Detection Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {detectedZones.map((zone) => (
                    <div
                      key={zone.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        zone.id === selectedZoneId
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedZoneId(zone.id)}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div 
                          className={`w-3 h-3 rounded-full ${
                            zone.type === 'logo' ? 'bg-red-500' :
                            zone.type === 'text' ? 'bg-blue-500' :
                            zone.type === 'background' ? 'bg-green-500' : 'bg-gray-500'
                          }`}
                        />
                        <span className="font-medium">{zone.name}</span>
                        {!zone.customizable && (
                          <Badge variant="secondary" className="text-xs">Fixed</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <div>Type: {zone.type}</div>
                        <div>Size: {Math.round(zone.bounds.width)} × {Math.round(zone.bounds.height)}px</div>
                        <div>Position: ({Math.round(zone.bounds.x)}, {Math.round(zone.bounds.y)})</div>
                        {zone.suggestedColors && zone.suggestedColors.length > 0 && (
                          <div className="mt-2">
                            <div className="text-xs font-medium mb-1">Suggested Colors:</div>
                            <div className="flex gap-1 flex-wrap">
                              {zone.suggestedColors.slice(0, 5).map((color, colorIndex) => (
                                <div
                                  key={colorIndex}
                                  className="w-4 h-4 rounded border border-gray-300"
                                  style={{ backgroundColor: color }}
                                  title={color}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>How to Use</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium">Upload Your Product Image</h4>
                    <p className="text-sm text-muted-foreground">
                      Click "Choose Image" and select any product image you want to analyze for customizable zones.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium">Analyze with Gemini AI</h4>
                    <p className="text-sm text-muted-foreground">
                      Click "Analyze with Gemini AI" to let the AI detect different zones in your product image.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium">Review Detected Zones</h4>
                    <p className="text-sm text-muted-foreground">
                      View the detected zones with color-coded overlays. Click on zones to select them and see details.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}