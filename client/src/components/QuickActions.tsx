import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Palette } from "lucide-react";
import { RoomScanModal } from "./RoomScanModal";
import { StyleQuizModal } from "./StyleQuizModal";

export function QuickActions() {
  const [showScanModal, setShowScanModal] = useState(false);
  const [showStyleModal, setShowStyleModal] = useState(false);

  return (
    <>
      <section className="max-w-lg mx-auto px-4 -mt-4 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <Button 
              onClick={() => setShowScanModal(true)}
              className="bg-gradient-to-r from-blue-600 to-blue-600 text-white p-4 rounded-xl text-center hover:shadow-lg transition-all duration-200 h-auto flex-col space-y-2"
            >
              <Camera className="w-6 h-6" />
              <div className="font-medium">Scan Room</div>
              <div className="text-xs opacity-90">Use camera</div>
            </Button>
            <Button 
              onClick={() => setShowStyleModal(true)}
              className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white p-4 rounded-xl text-center hover:shadow-lg transition-all duration-200 h-auto flex-col space-y-2"
            >
              <Palette className="w-6 h-6" />
              <div className="font-medium">Style Quiz</div>
              <div className="text-xs opacity-90">Find your taste</div>
            </Button>
          </div>
        </div>
      </section>

      <RoomScanModal 
        isOpen={showScanModal} 
        onClose={() => setShowScanModal(false)} 
      />
      <StyleQuizModal 
        isOpen={showStyleModal} 
        onClose={() => setShowStyleModal(false)} 
      />
    </>
  );
}
