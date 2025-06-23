import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Camera, X, Upload } from "lucide-react";

interface RoomScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RoomScanModal({ isOpen, onClose }: RoomScanModalProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [roomAnalysis, setRoomAnalysis] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const analyzeRoomMutation = useMutation({
    mutationFn: async (imageData: string) => {
      return await apiRequest("POST", "/api/analyze-room", { imageData });
    },
    onSuccess: (data) => {
      setRoomAnalysis(data);
      setIsScanning(false);
      toast({
        title: "Room analyzed successfully!",
        description: "Your room has been scanned and analyzed. Ready for layout generation.",
      });
    },
    onError: () => {
      setIsScanning(false);
      toast({
        title: "Analysis failed",
        description: "Failed to analyze room. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    
    // Convert to base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      analyzeRoomMutation.mutate(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleStartScanning = () => {
    fileInputRef.current?.click();
  };

  const handleProceedToLayout = () => {
    // Store room analysis in sessionStorage for layout generation
    if (roomAnalysis) {
      sessionStorage.setItem('roomAnalysis', JSON.stringify(roomAnalysis));
      onClose();
      // In a real app, navigate to layout generation page
      toast({
        title: "Ready for layout generation",
        description: "Proceed to style quiz or generate layout directly.",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg mx-4 rounded-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">Scan Your Room</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="text-gray-600 w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-6 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="text-blue-600 w-8 h-8" />
            </div>
            <h4 className="font-medium mb-2">Camera Access Required</h4>
            <p className="text-sm text-gray-600 mb-4">
              We need camera access to scan your room and detect dimensions, lighting, and existing furniture.
            </p>
            
            {/* Room Analysis Results or Upload Area */}
            <div className="bg-gray-800 rounded-lg h-48 flex items-center justify-center mb-4">
              <div className="text-center text-white">
                {isScanning ? (
                  <div className="space-y-2">
                    <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto"></div>
                    <div className="text-sm">Analyzing room...</div>
                  </div>
                ) : roomAnalysis ? (
                  <div className="space-y-2 text-sm">
                    <div className="text-green-400 font-medium">✓ Room Analyzed</div>
                    <div>Type: {roomAnalysis.roomType}</div>
                    <div>Size: {roomAnalysis.dimensions}</div>
                    <div>Lighting: {roomAnalysis.lighting}</div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 mx-auto mb-2" />
                    <div className="text-sm">Upload a room photo to analyze</div>
                  </>
                )}
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            
            {roomAnalysis ? (
              <Button 
                onClick={handleProceedToLayout}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium mb-2"
              >
                Proceed to Layout Generation
              </Button>
            ) : (
              <Button 
                onClick={handleStartScanning}
                disabled={isScanning || analyzeRoomMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium mb-2"
              >
                <Upload className="w-4 h-4 mr-2" />
                {isScanning ? "Analyzing..." : "Upload Room Photo"}
              </Button>
            )}
            <div className="text-xs text-gray-600 space-y-1">
              <div>• Take a clear photo of your room</div>
              <div>• Ensure good lighting for best results</div>
              <div>• Include furniture and room features</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
