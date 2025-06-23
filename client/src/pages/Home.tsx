import { MobileHeader } from "@/components/MobileHeader";
import { WelcomeHero } from "@/components/WelcomeHero";
import { QuickActions } from "@/components/QuickActions";
import { RecentLayouts } from "@/components/RecentLayouts";
import { LayoutGeneration } from "@/components/LayoutGeneration";
import { ProductShowcase } from "@/components/ProductShowcase";
import { MoodboardPreview } from "@/components/MoodboardPreview";
import { BottomNavigation } from "@/components/BottomNavigation";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader />
      <WelcomeHero />
      <QuickActions />
      <RecentLayouts />
      <LayoutGeneration />
      <ProductShowcase />
      <MoodboardPreview />
      <BottomNavigation />
      
      {/* Floating Action Button */}
      <button className="fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-r from-blue-600 to-amber-500 text-white rounded-full shadow-lg flex items-center justify-center z-30 hover:shadow-xl transition-shadow">
        <i className="fas fa-plus text-xl"></i>
      </button>
      
      {/* Bottom padding to prevent content hiding behind navigation */}
      <div className="h-20"></div>
    </div>
  );
}
