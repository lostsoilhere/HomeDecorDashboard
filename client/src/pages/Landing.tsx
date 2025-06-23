import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Palette, Home, Sparkles, Users, Star } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-amber-500 rounded-lg flex items-center justify-center">
                <Home className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold text-blue-600">DecorIQ</h1>
            </div>
            <Button onClick={handleLogin} className="bg-blue-600 hover:bg-blue-700">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 px-4">
        <div className="max-w-lg mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Transform Your Space with AI
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Scan your room, discover your style, and get personalized interior design layouts in minutes.
            </p>
            <Button 
              onClick={handleLogin}
              size="lg" 
              className="bg-gradient-to-r from-blue-600 to-amber-500 hover:from-blue-700 hover:to-amber-600 text-white px-8 py-3 text-lg"
            >
              Start Designing Now
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 px-4">
        <div className="max-w-lg mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            How It Works
          </h2>
          <div className="space-y-6">
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Camera className="text-blue-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">1. Scan Your Room</h3>
                    <p className="text-gray-600 text-sm">
                      Use your phone camera to scan and analyze your space. Our AI detects dimensions, lighting, and existing furniture.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Palette className="text-amber-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">2. Choose Your Style</h3>
                    <p className="text-gray-600 text-sm">
                      Take our visual style quiz to discover your taste - from Minimalist to Boho to Japandi and more.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sparkles className="text-green-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">3. Get AI Layouts</h3>
                    <p className="text-gray-600 text-sm">
                      Instantly receive personalized room layouts with product recommendations and shoppable moodboards.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 px-4 bg-white/50">
        <div className="max-w-lg mx-auto text-center">
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">10K+</div>
              <div className="text-sm text-gray-600">Rooms Designed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">4.8★</div>
              <div className="text-sm text-gray-600">User Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">₹2L+</div>
              <div className="text-sm text-gray-600">Money Saved</div>
            </div>
          </div>
          
          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 italic mb-4">
                "DecorIQ helped me transform my 1BHK into an Instagram-worthy space on a budget of just ₹25K. Amazing!"
              </p>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-amber-500 rounded-full"></div>
                <div className="text-sm">
                  <div className="font-semibold">Priya S.</div>
                  <div className="text-gray-500">Bangalore</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-4">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Space?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of users who've created their dream homes with DecorIQ
          </p>
          <Button 
            onClick={handleLogin}
            size="lg" 
            className="bg-gradient-to-r from-blue-600 to-amber-500 hover:from-blue-700 hover:to-amber-600 text-white px-8 py-3 text-lg w-full"
          >
            Start Your Free Design
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Free tier includes 1 room design • No credit card required
          </p>
        </div>
      </section>
    </div>
  );
}
