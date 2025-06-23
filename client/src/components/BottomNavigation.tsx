import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Home, Camera, Eye, ShoppingCart, User } from "lucide-react";

export function BottomNavigation() {
  const [location, setLocation] = useLocation();
  
  const { data: cartData } = useQuery({
    queryKey: ["/api/cart"],
  });
  
  const cartItemCount = cartData?.items?.length || 0;

  const navigationItems = [
    { path: "/", icon: Home, label: "Home", isActive: location === "/" },
    { path: "/scan", icon: Camera, label: "Scan", isActive: location === "/scan" },
    { path: "/layouts", icon: Eye, label: "Layouts", isActive: location === "/layouts" },
    { path: "/cart", icon: ShoppingCart, label: "Cart", isActive: location === "/cart", badge: cartItemCount },
    { path: "/profile", icon: User, label: "Profile", isActive: location === "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      <div className="max-w-lg mx-auto px-4">
        <div className="flex items-center justify-around py-2">
          {navigationItems.map(({ path, icon: Icon, label, isActive, badge }) => (
            <Button
              key={path}
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center py-2 px-3 relative ${
                isActive ? 'text-blue-600' : 'text-gray-600'
              }`}
              onClick={() => setLocation(path)}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-blue-600' : 'text-gray-600'}`} />
              <span className={`text-xs ${isActive ? 'font-medium text-blue-600' : 'text-gray-600'}`}>
                {label}
              </span>
              {badge && badge > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                  {badge > 9 ? "9+" : badge}
                </div>
              )}
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
