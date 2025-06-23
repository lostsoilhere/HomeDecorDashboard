import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, LogOut, Crown, Settings, Home, Camera, Palette, ShoppingCart } from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <MobileHeader />
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-20 bg-gray-200 rounded-xl"></div>
            <div className="h-40 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const subscriptionTier = user?.subscriptionTier || 'freemium';

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader />
      
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Profile Header */}
        <Card className="mb-6 border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-r from-blue-600 to-amber-500 flex items-center justify-center">
                {user?.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-white" />
                )}
              </div>
              
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user?.email?.split('@')[0] || 'User'
                  }
                </h2>
                <p className="text-gray-600 text-sm">{user?.email}</p>
                <div className="flex items-center mt-2">
                  <Badge 
                    className={`${
                      subscriptionTier === 'premium' 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {subscriptionTier === 'premium' && <Crown className="w-3 h-3 mr-1" />}
                    {subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card className="mb-6 border border-gray-100">
          <CardHeader>
            <CardTitle className="text-lg">Your Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Home className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-blue-600">5</div>
                <div className="text-xs text-gray-600">Rooms Scanned</div>
              </div>
              <div className="text-center p-4 bg-amber-50 rounded-lg">
                <Palette className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-amber-600">12</div>
                <div className="text-xs text-gray-600">Layouts Created</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription */}
        <Card className="mb-6 border border-gray-100">
          <CardHeader>
            <CardTitle className="text-lg">Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            {subscriptionTier === 'freemium' ? (
              <div className="text-center py-4">
                <Crown className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Upgrade to Premium</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Unlock unlimited room designs, photorealistic exports, and priority support.
                </p>
                <Button className="bg-gradient-to-r from-blue-600 to-amber-500 hover:from-blue-700 hover:to-amber-600 text-white">
                  Upgrade for ₹199/month
                </Button>
              </div>
            ) : (
              <div className="text-center py-4">
                <Crown className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Premium Member</h3>
                <p className="text-sm text-gray-600">
                  You have access to all premium features. Thank you for your support!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="mb-6 border border-gray-100">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="ghost" className="w-full justify-start">
              <Settings className="w-4 h-4 mr-3" />
              Account Settings
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Camera className="w-4 h-4 mr-3" />
              Scan New Room
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Palette className="w-4 h-4 mr-3" />
              Retake Style Quiz
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <ShoppingCart className="w-4 h-4 mr-3" />
              Purchase History
            </Button>
          </CardContent>
        </Card>

        {/* Logout */}
        <Card className="border border-red-100">
          <CardContent className="p-6">
            <Button 
              variant="ghost" 
              className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-3" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
      <div className="h-20"></div>
    </div>
  );
}
