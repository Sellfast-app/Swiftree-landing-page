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

/**
 * Sign up button colours, following the menu button in the designs: white on
 * green, orange and blue screens, and the screen's own accent everywhere else.
 * A section picks one with data-header-tone.
 */
const BUTTON_TONES = {
  green: "bg-[#005124] text-white hover:bg-[#005124]",
  blue: "bg-[#00216A] text-white hover:bg-[#00216A]",
  orange: "bg-[#EB9214] text-[#352000] hover:bg-[#EB9214]",
  "white-green": "bg-white text-[#005124] hover:bg-white",
  "white-brown": "bg-white text-[#352000] hover:bg-white",
  "white-blue": "bg-white text-[#00216A] hover:bg-white",
};
type ButtonTone = keyof typeof BUTTON_TONES;

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const location = useLocation();
  
  // Light backgrounds (home and about) use dark header text and the dark logo
  const isAboutPage = location.pathname === "/about";
  const isHome = location.pathname === "/";
  const isPricingPage = location.pathname === "/pricing";
  const isCareersPage = location.pathname === "/careers";
  const isPrivacyPage = location.pathname === "/privacy";
  // These pages mix light and dark sections, so the header follows the one under it.
  const followsSections = isHome || isPricingPage || isCareersPage || isPrivacyPage;

  // The header turns white while a dark section is under it. Pricing and careers open on a dark hero.
  const [overDark, setOverDark] = useState(isPricingPage || isCareersPage);
  const [sectionTone, setSectionTone] = useState<ButtonTone | null>(isCareersPage ? "white-brown" : null);
  useEffect(() => {
    if (!followsSections) {
      setOverDark(false);
      setSectionTone(null);
      return;
    }
    const onScroll = () => {
      const els = document.querySelectorAll("[data-dark-section]");
      let dark = false;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 64 && r.bottom > 64) dark = true;
      });
      // Dark cards on a light section count only when they fill the width, as on phones,
      // and once they reach the middle of the bar, where the logo and menu icon sit.
      document.querySelectorAll("[data-dark-card]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const fillsWidth = r.left <= 28 && r.right >= document.documentElement.clientWidth - 28;
        if (fillsWidth && r.top <= 32 && r.bottom > 32) dark = true;
      });
      setOverDark(dark);

      let tone: ButtonTone | null = null;
      document.querySelectorAll<HTMLElement>("[data-header-tone]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 64 && r.bottom > 64) tone = el.dataset.headerTone as ButtonTone;
      });
      setSectionTone(tone);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Some sections change colour while pinned.
    const observer = new MutationObserver(onScroll);
    observer.observe(document.body, { subtree: true, attributeFilter: ["data-header-tone"] });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [followsSections, location.pathname]);

  // Lock background scroll for the mobile full-screen menu.
  useEffect(() => {
    if (!isMenuOpen) return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMenuOpen]);

  const isLightPage = isAboutPage || (followsSections && !overDark);
  
  const buttonTone = BUTTON_TONES[sectionTone ?? (isLightPage ? "green" : "white-green")];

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
  
  const pricingPlans = [
    {
      name: "Free Plan",
      price: "₦0",
      description: "No upfront subscription payment."
    },
    {
      name: "Premium Plan",
      price: "From ₦15,000",
      description: "₦5,000 per month, billed every 3, 6 or 12 months."
    }
  ];

  return (
    <>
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
                href="/pricing" 
                className={`${textColorClass} ${hoverColorClass} transition-colors ${isLightPage && isPricingPage ? 'font-semibold text-green-600' : ''}`}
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
                className={`${textColorClass} ${hoverColorClass} transition-colors ${isLightPage && (isAboutPage || isHome) ? 'font-semibold text-green-600' : ''}`}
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
              className={`${buttonTone} shadow-none transition-[background-color,color,opacity] duration-300 hover:opacity-90`}
              asChild
            >
              <a href="https://vendor.swiftree.app/signup" target="_blank" rel="noopener noreferrer">
                Sign up <ArrowRight className="ml-2 h-4 w-4" />
              </a> 
            </Button>
          </div>
             {/* Mobile menu button */}
             <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={isMenuOpen}
                className={isLightPage ? "hover:bg-gray-100 shadow-none" : "hover:bg-green-light/50"}
              >
                <Menu className={`h-6 w-6 ${isLightPage ? 'text-gray-900' : 'text-white'}`} />
              </Button>
            </div>
        </div>
      </div>
    </header>

         {/* Mobile Navigation. Kept outside <header>: its backdrop-blur would trap a fixed child inside the 64px bar. */}
         {isMenuOpen && (
                   <div data-lenis-prevent className="fixed inset-0 z-[60] flex flex-col overflow-y-auto md:hidden animate-in fade-in-0 duration-300 bg-white">
                     <div className="flex items-center justify-between px-5 pt-5 pb-4">
                       <a href="/" onClick={() => setIsMenuOpen(false)} className="flex items-center">
                         <img src="/lovable-uploads/logo1.png" alt="Swiftree" className="h-8 w-auto" />
                       </a>
                       <button type="button" onClick={() => setIsMenuOpen(false)} aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-gray-100">
                         <X className="h-6 w-6" />
                       </button>
                     </div>
                     <div className="flex-1 px-5 pb-8">
                      <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
                {/* <a
                  href="#features"
                  className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-green-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Features
                </a> */}
                <a
                  href="/about"
                  className={`block px-3 py-2 text-base font-medium text-gray-900 hover:text-green-600 transition-colors ${isAboutPage ? 'font-semibold text-green-600' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  About
                </a>
                <a
                  href="/privacy"
                  className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-green-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Privacy
                </a>
                {/* <a
                  href="/marketplace"
                  className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-green-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Marketplace
                </a> */}
                <div className="px-3 py-2">
                  <a
                    href="/pricing"
                    className="mb-2 block text-base font-medium text-gray-900 hover:text-green-600 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Pricing
                  </a>
                  {pricingPlans.map((plan) => (
                    <div key={plan.name} className="ml-4 mb-3 p-3 bg-gray-50 rounded-lg shadow-none">
                      <div className="font-medium text-gray-900">{plan.name}</div>
                      <div className="text-sm font-bold text-green-primary">{plan.price}</div>
                      <div className="text-sm text-gray-700">{plan.description}</div>
                    </div>
                  ))}
                </div>
                <div className="px-3 py-2 space-y-2">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-gray-900 hover:bg-gray-100 shadow-none" 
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
                    className="w-full bg-[#005124] hover:opacity-90 transition-opacity shadow-none" 
                    asChild
                  >
                    <a 
                      href="https://vendor.swiftree.app/signup" 
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign up
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
    </>
  );
};

export default Header;
