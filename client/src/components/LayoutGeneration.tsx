import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CheckCircle, Clock, Sparkles } from "lucide-react";

export function LayoutGeneration() {
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  const generateLayoutMutation = useMutation({
    mutationFn: async () => {
      // Demo room analysis data
      const roomAnalysis = {
        dimensions: "12x10 ft",
        lighting: "Natural light from east-facing window",
        existingFurniture: ["Basic bed", "Small wardrobe"],
        roomType: "Bedroom",
        features: ["Window", "Electrical outlets"]
      };

      return await apiRequest("POST", "/api/generate-layout", {
        roomAnalysis,
        stylePreferences: ["Minimalist"],
        budget: 45000,
      });
    },
    onMutate: () => {
      setStep(1);
      setTimeout(() => setStep(2), 1000);
      setTimeout(() => setStep(3), 3000);
    },
    onSuccess: (data) => {
      setStep(4);
      toast({
        title: "Layout generated successfully!",
        description: "Your personalized room layout is ready to view.",
      });
      setTimeout(() => setStep(1), 2000);
    },
    onError: () => {
      setStep(1);
      toast({
        title: "Generation failed",
        description: "Failed to generate layout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateLayout = () => {
    generateLayoutMutation.mutate();
  };

  return (
    <section className="max-w-lg mx-auto px-4 py-6">
      <Card className="border border-gray-100">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">AI Layout Generation</h3>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-blue-600 text-sm font-medium"
              onClick={handleGenerateLayout}
              disabled={isGenerating}
            >
              Try Demo
            </Button>
          </div>
          
          <div className="space-y-4">
            <div className={`rounded-lg p-4 ${step >= 1 ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">Room Analysis</span>
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  {step >= 1 ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-600">
                Dimensions: 12x10 ft • Lighting: Natural • Style: Minimalist
              </div>
            </div>
            
            <div className={`rounded-lg p-4 ${step >= 2 ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">AI Processing</span>
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  {step === 2 && generateLayoutMutation.isPending ? (
                    <Clock className="w-5 h-5 text-amber-600 animate-spin" />
                  ) : step > 2 ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-600">
                {step === 2 && generateLayoutMutation.isPending 
                  ? "Analyzing your preferences and generating layouts..."
                  : "Generate layouts based on your preferences"
                }
              </div>
            </div>

            <div className={`rounded-lg p-4 ${step >= 3 ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">Moodboard Creation</span>
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  {step === 3 && generateLayoutMutation.isPending ? (
                    <Clock className="w-5 h-5 text-amber-600 animate-spin" />
                  ) : step > 3 ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-600">
                {step === 3 && generateLayoutMutation.isPending 
                  ? "Creating visual moodboard and product recommendations..."
                  : "Visual layout with shopping recommendations"
                }
              </div>
            </div>

            <div className={`rounded-lg p-4 ${step >= 4 ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">Layout Complete</span>
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  {step >= 4 ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-600">
                {step >= 4 
                  ? "Your personalized layout is ready!"
                  : "Ready for viewing and shopping"
                }
              </div>
            </div>
            
            <Button 
              onClick={handleGenerateLayout}
              disabled={generateLayoutMutation.isPending}
              className="w-full bg-gradient-to-r from-blue-600 to-amber-500 hover:from-blue-700 hover:to-amber-600 text-white py-3 rounded-xl font-medium"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {generateLayoutMutation.isPending ? "Generating..." : "Generate Demo Layout"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
