import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Tag, Share2, Edit, Eye } from "lucide-react";

export default function Layouts() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: layouts, isLoading, error } = useQuery({
    queryKey: ["/api/layouts"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  if (error && isUnauthorizedError(error as Error)) {
    return null; // Will redirect via useEffect
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-amber-100 text-amber-800">In Progress</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Draft</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader />
      
      <div className="max-w-lg mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Layouts</h1>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            New Layout
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border border-gray-100">
                <CardContent className="p-0">
                  <Skeleton className="w-full h-32" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <div className="flex space-x-2">
                      <Skeleton className="h-8 flex-1" />
                      <Skeleton className="h-8 w-12" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : layouts && layouts.length > 0 ? (
          <div className="space-y-4">
            {layouts.map((layout: any) => (
              <Card key={layout.id} className="border border-gray-100 overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative">
                    {layout.moodboard ? (
                      <img 
                        src={layout.moodboard} 
                        alt="Layout preview" 
                        className="w-full h-32 object-cover"
                      />
                    ) : (
                      <div className="w-full h-32 bg-gradient-to-br from-blue-100 to-amber-100 flex items-center justify-center">
                        <div className="text-center text-gray-600">
                          <Eye className="w-8 h-8 mx-auto mb-2" />
                          <span className="text-sm">No preview available</span>
                        </div>
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      {getStatusBadge(layout.status)}
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">
                        Layout #{layout.id}
                      </h3>
                      <span className="text-sm text-gray-500 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatDate(layout.createdAt)}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <Tag className="w-3 h-3 mr-1" />
                      <span>Budget: ₹{layout.budget || "Not set"}</span>
                      <span className="mx-2">•</span>
                      <span>Style: {layout.styleId ? "Custom" : "Not set"}</span>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button 
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                        size="sm"
                      >
                        {layout.status === "completed" ? "View Layout" : "Continue"}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="px-3"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="px-3"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Eye className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No layouts yet</h3>
            <p className="text-gray-600 mb-6">
              Start by scanning a room or taking the style quiz to create your first layout.
            </p>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Create First Layout
            </Button>
          </div>
        )}
      </div>

      <BottomNavigation />
      <div className="h-20"></div>
    </div>
  );
}
