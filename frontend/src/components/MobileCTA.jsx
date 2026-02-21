import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Utensils, ShoppingCart } from "lucide-react";
import { restaurantInfo } from "../data/menuData";
import { Button } from "./ui/button";
import useCartStore from "../store/cartStore";

const MobileCTA = () => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();
  const { getTotalItems, getTotalPrice } = useCartStore();
  const totalItems = getTotalItems();
  const totalPrice = getTotalPrice();
  
  // Only show on home page
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      // Show CTA after scrolling past hero section
      setIsVisible(window.scrollY > window.innerHeight * 0.5);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isHomePage) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur-md border-t border-border shadow-lg md:hidden"
          data-testid="mobile-cta"
        >
          {totalItems > 0 ? (
            <Link to="/checkout">
              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full py-5 text-lg font-semibold shadow-lg"
                data-testid="mobile-checkout-btn"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Checkout ({totalItems}) • ₹{totalPrice}
              </Button>
            </Link>
          ) : (
            <Link to="/menu">
              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full py-5 text-lg font-semibold shadow-lg"
                data-testid="mobile-cta-btn"
              >
                <Utensils className="w-5 h-5 mr-2" />
                Order Food Now
              </Button>
            </Link>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileCTA;
