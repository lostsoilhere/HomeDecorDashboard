import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Plus, ShoppingCart, Check } from "lucide-react";
import { useState } from "react";

export function ProductShowcase() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [addingToCart, setAddingToCart] = useState<number | null>(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ["/api/products"],
  });

  const { data: cartData } = useQuery({
    queryKey: ["/api/cart"],
  });

  const addToCartMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: number; quantity: number }) => {
      await apiRequest("POST", "/api/cart/items", { productId, quantity });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      setAddingToCart(variables.productId);
      setTimeout(() => setAddingToCart(null), 2000);
      toast({
        title: "Added to cart!",
        description: "Item has been added to your shopping cart.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    },
  });

  const trendingProducts = products?.slice(0, 4) || [];
  const cartTotal = cartData?.items?.reduce((total: number, item: any) => {
    return total + (parseFloat(item.product.price) * item.quantity);
  }, 0) || 0;
  const cartItemCount = cartData?.items?.length || 0;

  const handleAddToCart = (productId: number) => {
    addToCartMutation.mutate({ productId, quantity: 1 });
  };

  return (
    <section className="max-w-lg mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Trending Products</h3>
        <Button variant="ghost" size="sm" className="text-blue-600 text-sm font-medium">
          Browse All
        </Button>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        {isLoading ? (
          [1, 2, 3, 4].map((i) => (
            <Card key={i} className="border border-gray-100 overflow-hidden">
              <CardContent className="p-0">
                <Skeleton className="w-full h-24" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-6 w-6 rounded" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          trendingProducts.map((product: any) => (
            <Card key={product.id} className="border border-gray-100 overflow-hidden">
              <CardContent className="p-0">
                <div className="relative">
                  {product.productImageUrl ? (
                    <img 
                      src={product.productImageUrl} 
                      alt={product.productName}
                      className="w-full h-24 object-cover"
                    />
                  ) : (
                    <div className="w-full h-24 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <ShoppingCart className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h4 className="font-medium text-sm mb-1 truncate">
                    {product.productName}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-600 font-semibold text-sm">
                      ₹{parseFloat(product.price).toLocaleString()}
                    </span>
                    <Button
                      size="sm"
                      className={`h-6 w-6 p-0 rounded text-xs ${
                        addingToCart === product.id
                          ? 'bg-green-500 hover:bg-green-600'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                      onClick={() => handleAddToCart(product.id)}
                      disabled={addToCartMutation.isPending}
                    >
                      {addingToCart === product.id ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Plus className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      
      {/* Shopping Cart Summary */}
      {cartItemCount > 0 && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-green-700">Cart Total</div>
                <div className="text-lg font-semibold text-green-800">
                  ₹{cartTotal.toLocaleString()}
                </div>
              </div>
              <Button 
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm"
              >
                View Cart ({cartItemCount})
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
