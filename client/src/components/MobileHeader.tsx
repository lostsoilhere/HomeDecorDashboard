import { useAuth } from "@/hooks/useAuth";
import { Home, Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileHeader() {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-lg mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-amber-500 rounded-lg flex items-center justify-center">
              <Home className="text-white w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-blue-600">DecorIQ</h1>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="p-2 rounded-full bg-gray-50">
              <Bell className="text-gray-600 w-4 h-4" />
            </Button>
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-r from-blue-600 to-amber-500 flex items-center justify-center">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="text-white w-4 h-4" />
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
