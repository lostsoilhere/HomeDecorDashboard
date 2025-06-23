import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Share2, Eye, Tag } from "lucide-react";

export function RecentLayouts() {
  const { data: layouts, isLoading } = useQuery({
    queryKey: ["/api/layouts"],
  });

  const recentLayouts = layouts?.slice(0, 2) || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 text-xs">
            ✓ Completed
          </Badge>
        );
      case "in_progress":
        return (
          <Badge className="bg-amber-100 text-amber-800 text-xs">
            ⏱ In Progress
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 text-xs">
            📝 Draft
          </Badge>
        );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.ceil(diffDays / 7)} weeks ago`;
  };

  return (
    <section className="max-w-lg mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Recent Layouts</h3>
        <Button variant="ghost" size="sm" className="text-blue-600 text-sm font-medium">
          View All
        </Button>
      </div>
      
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          [1, 2].map((i) => (
            <Card key={i} className="border border-gray-100 overflow-hidden">
              <CardContent className="p-0">
                <Skeleton className="w-full h-32" />
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="h-3 w-40" />
                  <div className="flex space-x-2">
                    <Skeleton className="h-8 flex-1" />
                    <Skeleton className="h-8 w-12" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : recentLayouts.length > 0 ? (
          recentLayouts.map((layout: any) => (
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
                    <h4 className="font-medium">Layout #{layout.id}</h4>
                    <span className="text-sm text-gray-600">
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
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Eye className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">No layouts yet</h4>
            <p className="text-sm text-gray-600">
              Create your first layout by scanning a room or taking the style quiz.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
