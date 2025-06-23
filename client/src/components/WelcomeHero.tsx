import { useAuth } from "@/hooks/useAuth";

export function WelcomeHero() {
  const { user } = useAuth();
  
  const userName = user?.firstName || user?.email?.split('@')[0] || 'there';

  return (
    <section className="bg-gradient-to-br from-blue-600 via-blue-600 to-amber-500 text-white py-8">
      <div className="max-w-lg mx-auto px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Welcome back, {userName}!</h2>
          <p className="text-blue-100 mb-6">Ready to transform another space? Let's create something beautiful.</p>
          
          {/* User Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white/10 backdrop-blur rounded-lg p-3 text-center">
              <div className="text-lg font-bold">5</div>
              <div className="text-xs text-blue-100">Rooms Scanned</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-3 text-center">
              <div className="text-lg font-bold">12</div>
              <div className="text-xs text-blue-100">Layouts Created</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-3 text-center">
              <div className="text-lg font-bold">₹45K</div>
              <div className="text-xs text-blue-100">Budget Used</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
