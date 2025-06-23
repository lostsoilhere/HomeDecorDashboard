import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { X } from "lucide-react";

interface StyleQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const quizQuestions = [
  {
    id: 1,
    question: "Which style speaks to you?",
    description: "Choose the style that best represents your ideal home aesthetic.",
    styles: [
      { id: 1, name: "Minimalist", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 2, name: "Boho", image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 3, name: "Japandi", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 4, name: "Modern", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
    ]
  },
  {
    id: 2,
    question: "What's your preferred color palette?",
    description: "Select the colors that make you feel most at home.",
    styles: [
      { id: 1, name: "Neutral & Warm", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 2, name: "Bold & Vibrant", image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 3, name: "Cool & Calming", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 4, name: "Monochrome", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
    ]
  },
  {
    id: 3,
    question: "How do you like your furniture?",
    description: "Choose the furniture style that appeals to you most.",
    styles: [
      { id: 1, name: "Clean Lines", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 2, name: "Curved & Soft", image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 3, name: "Vintage & Rustic", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
      { id: 4, name: "Contemporary", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" },
    ]
  }
];

export function StyleQuizModal({ isOpen, onClose }: StyleQuizModalProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: availableStyles } = useQuery({
    queryKey: ["/api/styles"],
  });

  const saveStylesMutation = useMutation({
    mutationFn: async (styleIds: number[]) => {
      await apiRequest("POST", "/api/user/styles", { styleIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/styles"] });
      
      // Check if we have room analysis data
      const roomAnalysis = sessionStorage.getItem('roomAnalysis');
      if (roomAnalysis) {
        // Trigger layout generation
        generateLayoutMutation.mutate({
          roomAnalysis: JSON.parse(roomAnalysis),
          stylePreferences: selectedAnswers[0] ? [selectedAnswers[0].toString()] : ["Minimalist"],
        });
      } else {
        toast({
          title: "Style preferences saved!",
          description: "We'll use these to create personalized layouts for you.",
        });
        onClose();
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save style preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateLayoutMutation = useMutation({
    mutationFn: async ({ roomAnalysis, stylePreferences }: any) => {
      return await apiRequest("POST", "/api/generate-layout", {
        roomAnalysis,
        stylePreferences,
        budget: 50000, // Default budget
      });
    },
    onSuccess: (data) => {
      sessionStorage.removeItem('roomAnalysis'); // Clean up
      toast({
        title: "Layout generated!",
        description: "Your personalized room layout is ready.",
      });
      onClose();
      // In a real app, navigate to layout view with the generated data
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate layout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentQuestionData = quizQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;
  const isLastQuestion = currentQuestion === quizQuestions.length - 1;

  const handleStyleSelect = (styleId: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion]: styleId
    }));
  };

  const handleNext = () => {
    if (!selectedAnswers[currentQuestion]) {
      toast({
        title: "Please select an option",
        description: "Choose a style preference to continue.",
        variant: "destructive",
      });
      return;
    }

    if (isLastQuestion) {
      // Convert quiz answers to style preferences
      // For now, we'll map the first question's answer to style IDs
      const selectedStyleIds = [selectedAnswers[0]]; // Simplified mapping
      saveStylesMutation.mutate(selectedStyleIds);
    } else {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    if (isLastQuestion) {
      onClose();
    } else {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setSelectedAnswers({});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg mx-4 max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">Style Preference Quiz</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="text-gray-600 w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <Progress value={progress} className="mb-2" />
            <p className="text-sm text-gray-600">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-lg font-medium">{currentQuestionData.question}</h4>
            <p className="text-gray-600 text-sm">{currentQuestionData.description}</p>
            
            <div className="grid grid-cols-2 gap-3">
              {currentQuestionData.styles.map((style) => (
                <div 
                  key={style.id}
                  className={`relative cursor-pointer group ${
                    selectedAnswers[currentQuestion] === style.id ? 'ring-2 ring-blue-600' : ''
                  }`}
                  onClick={() => handleStyleSelect(style.id)}
                >
                  <img 
                    src={style.image} 
                    alt={style.name}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-lg transition-all duration-200"></div>
                  <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-medium">
                    {style.name}
                  </div>
                  {selectedAnswers[currentQuestion] === style.id && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="flex space-x-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={handleSkip}
              >
                Skip Question
              </Button>
              <Button 
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                onClick={handleNext}
                disabled={saveStylesMutation.isPending || generateLayoutMutation.isPending}
              >
                {isLastQuestion 
                  ? (saveStylesMutation.isPending || generateLayoutMutation.isPending ? "Processing..." : "Complete Quiz")
                  : "Next Question"
                }
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
