import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Menu, X } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const location = useLocation();
  
  // Light backgrounds (home and about) use dark header text and the dark logo
  const isAboutPage = location.pathname === "/about";
  const isHome = location.pathname === "/";

  // On the home page the header turns white once the dark green story section scrolls under it.
  const [overDark, setOverDark] = useState(false);
  useEffect(() => {
    if (!isHome) {
      setOverDark(false);
      return;
    }
    const onScroll = () => {
      const els = document.querySelectorAll("[data-dark-section]");
      let dark = false;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 64 && r.bottom > 64) dark = true;
      });
      setOverDark(dark);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  const isLightPage = isAboutPage || (isHome && !overDark);
  
  // Text color classes based on page
  const textColorClass = isLightPage 
    ? "text-gray-900"  // Dark text for about page
    : "text-white [text-shadow:_0_1px_2px_rgb(0_0_0_/_40%)]";  // White text with shadow for other pages
  
  const hoverColorClass = isLightPage 
    ? "hover:text-green-600"  // Green hover for about page
    : "hover:text-green-primary";  // Default green hover
  
  const buttonTextColor = isLightPage 
    ? "text-gray-900 hover:bg-gray-100"  // Dark text, light hover for about page
    : "text-white hover:bg-green-light/50";  // White text for other pages
  
  const mobileTextColorClass = isLightPage 
    ? "text-gray-900 hover:text-green-600"  // Dark text for mobile on about page
    : "text-foreground hover:text-green-primary";  // Default for other pages

  const pricingPlans = [
    {
      name: "Starter",
      price: "Free for 14 days",
      description: "Professional features for 14 days",
      features: ["WhatsApp Integration", "Product Catalog", "Order Management", "Basic Analytics"]
    },
    {
      name: "Professional",
      price: "₦5,000/month",
      description: "Custom storefront for SMEs",
      features: ["Custom Storefront", "Advanced Analytics", "Payment Integration", "Unlimited Products", "24/7 Support"]
    }
  ];

  return (
    <header className={`fixed top-0 w-full bg-transparent backdrop-blur-md z-50 ${isLightPage ? '' : ''}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <a href="/"> <img 
              src={isLightPage ? "/lovable-uploads/logo1.png" : "/lovable-uploads/logo.png"} 
              alt="Swiftree" 
              className={`h-8 w-auto ${isLightPage ? '' : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]'}`}
            />  </a>
           
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
            <a 
                href="#pricing" 
                className={`${textColorClass} ${hoverColorClass} transition-colors`}
              >
                Pricing
              </a>
              
              {/* <a 
                href="#features" 
                className={`${textColorClass} ${hoverColorClass} transition-colors`}
              >
                Features
              </a> */}
              <a 
                href="/about" 
                className={`${textColorClass} ${hoverColorClass} transition-colors ${isLightPage ? 'font-semibold text-green-600' : ''}`}
              >
                About
              </a>
              {/* <a
                href="/marketplace"
                className={`${textColorClass} ${hoverColorClass} transition-colors`}
              >
                Marketplace
              </a> */}
              <a 
                href="/privacy" 
                className={`${textColorClass} ${hoverColorClass} transition-colors`}
              >
                Privacy
              </a>
            </nav>
          </div>
    
          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className={`${buttonTextColor} transition-colors ${isLightPage ? 'shadow-none' : ''}`}
              asChild
            >
              <a href="https://vendor.swiftree.app/login" target="_blank" rel="noopener noreferrer">
                Login
              </a>
            </Button>
            <Button 
              className={`bg-[#206730] hover:opacity-90 transition-opacity ${isLightPage ? 'shadow-none' : 'shadow-lg'}`}
              asChild
            >
              <a href="https://vendor.swiftree.app/signup" target="_blank" rel="noopener noreferrer">
                Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
              </a> 
            </Button>
          </div>
             {/* Mobile menu button */}
             <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={isLightPage ? "hover:bg-gray-100 shadow-none" : "hover:bg-green-light/50"}
              >
                {isMenuOpen ? (
                  <X className={`h-6 w-6 ${isLightPage ? 'text-gray-900' : 'text-gray-900'}`} />
                ) : (
                  <Menu className={`h-6 w-6 ${isLightPage ? 'text-gray-900' : 'text-gray-900'}`} />
                )}
              </Button>
            </div>
        </div>
         {/* Mobile Navigation */}
         {isMenuOpen && (
            <div className="md:hidden">
              <div className={`px-2 pt-2 pb-3 space-y-1 ${isLightPage ? 'bg-white' : 'bg-background'} border-t ${isLightPage ? 'border-gray-200' : 'border-green-light/20'}`}>
                {/* <a
                  href="#features"
                  className={`block px-3 py-2 text-base font-medium ${mobileTextColorClass} transition-colors`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Features
                </a> */}
                <a
                  href="/about"
                  className={`block px-3 py-2 text-base font-medium ${mobileTextColorClass} transition-colors ${isLightPage ? 'font-semibold text-green-600' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  About
                </a>
                <a
                  href="/privacy"
                  className={`block px-3 py-2 text-base font-medium ${mobileTextColorClass} transition-colors`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Privacy
                </a>
                {/* <a
                  href="/marketplace"
                  className={`block px-3 py-2 text-base font-medium ${mobileTextColorClass} transition-colors`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Marketplace
                </a> */}
                <div className="px-3 py-2">
                  <div className={`text-base font-medium ${isLightPage ? 'text-gray-900' : 'text-foreground'} mb-2`}>Pricing</div>
                  {pricingPlans.map((plan) => (
                    <div key={plan.name} className={`ml-4 mb-3 p-3 ${isLightPage ? 'bg-gray-50' : 'bg-green-light/20'} rounded-lg ${isLightPage ? 'shadow-none' : ''}`}>
                      <div className={`font-medium ${isLightPage ? 'text-gray-900' : ''}`}>{plan.name}</div>
                      <div className="text-sm font-bold text-green-primary">{plan.price}</div>
                      <div className={`text-sm ${isLightPage ? 'text-gray-700' : 'text-muted-foreground'}`}>{plan.description}</div>
                    </div>
                  ))}
                </div>
                <div className="px-3 py-2 space-y-2">
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start ${isLightPage ? 'text-gray-900 hover:bg-gray-100 shadow-none' : 'hover:bg-green-light/50'}`} 
                    asChild
                  >
                    <a 
                      href="https://vendor.swiftree.app/login" 
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </a>
                  </Button>
                  <Button 
                    className={`w-full bg-[#206730] hover:opacity-90 transition-opacity ${isLightPage ? 'shadow-none' : ''}`} 
                    asChild
                  >
                    <a 
                      href="https://vendor.swiftree.app/signup" 
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Start Free Trial
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          )}
      </div>
    </header>
  );
};

export default Header;
