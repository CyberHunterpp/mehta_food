import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, ShoppingCart, Utensils } from "lucide-react";
import { navLinks, restaurantInfo } from "../data/menuData";
import { Button } from "./ui/button";
import useCartStore from "../store/cartStore";
import CartDrawer from "./CartDrawer";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  
  const { getTotalItems } = useCartStore();
  const totalItems = getTotalItems();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // On non-home pages, always show scrolled style
  const showScrolledStyle = scrolled || !isHomePage;

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          showScrolledStyle
            ? "bg-background/95 backdrop-blur-md shadow-md border-b border-border"
            : "bg-transparent"
        }`}
        data-testid="navbar"
      >
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/">
              <motion.div
                className="flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                data-testid="navbar-logo"
              >
                <span
                  className={`font-bold text-xl md:text-2xl font-['Playfair_Display'] ${
                    showScrolledStyle ? "text-secondary" : "text-white"
                  }`}
                >
                  {restaurantInfo.name}
                </span>
              </motion.div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              {isHomePage && navLinks.map((link) => (
                link.isRoute ? (
                  <Link key={link.name} to={link.href}>
                    <motion.span
                      className={`font-medium transition-colors hover:text-primary cursor-pointer ${
                        showScrolledStyle ? "text-foreground/80" : "text-white/90"
                      }`}
                      whileHover={{ scale: 1.1 }}
                      data-testid={`nav-link-${link.name.toLowerCase()}`}
                    >
                      {link.name}
                    </motion.span>
                  </Link>
                ) : (
                  <motion.a
                    key={link.name}
                    href={link.href}
                    className={`font-medium transition-colors hover:text-primary ${
                      showScrolledStyle ? "text-foreground/80" : "text-white/90"
                    }`}
                    whileHover={{ scale: 1.1 }}
                    data-testid={`nav-link-${link.name.toLowerCase()}`}
                  >
                    {link.name}
                  </motion.a>
                )
              ))}
              
              {/* Order Food / Menu Button */}
              <Link to="/menu">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6"
                    data-testid="nav-order-food-btn"
                  >
                    <Utensils className="w-4 h-4 mr-2" />
                    Order Food
                  </Button>
                </motion.div>
              </Link>

              {/* Cart Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsCartOpen(true)}
                className={`relative p-2 rounded-full transition-colors ${
                  showScrolledStyle
                    ? "hover:bg-muted text-foreground"
                    : "hover:bg-white/10 text-white"
                }`}
                data-testid="nav-cart-btn"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground rounded-full text-xs font-bold flex items-center justify-center"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </motion.button>
            </div>

            {/* Mobile Right Section */}
            <div className="flex items-center gap-2 md:hidden">
              {/* Cart Button Mobile */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsCartOpen(true)}
                className={`relative p-2 rounded-full ${
                  showScrolledStyle ? "text-foreground" : "text-white"
                }`}
                data-testid="mobile-cart-btn"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground rounded-full text-xs font-bold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </motion.button>

              {/* Mobile Menu Button */}
              <button
                className="p-2"
                onClick={() => setIsOpen(!isOpen)}
                data-testid="mobile-menu-btn"
              >
                {isOpen ? (
                  <X className={showScrolledStyle ? "text-foreground" : "text-white"} size={24} />
                ) : (
                  <Menu className={showScrolledStyle ? "text-foreground" : "text-white"} size={24} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-background border-t border-border"
              data-testid="mobile-menu"
            >
              <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
                {isHomePage && navLinks.map((link) => (
                  link.isRoute ? (
                    <Link key={link.name} to={link.href} onClick={() => setIsOpen(false)}>
                      <motion.span
                        className="text-foreground/80 hover:text-primary font-medium py-2 block"
                        whileHover={{ x: 10 }}
                        data-testid={`mobile-nav-${link.name.toLowerCase()}`}
                      >
                        {link.name}
                      </motion.span>
                    </Link>
                  ) : (
                    <motion.a
                      key={link.name}
                      href={link.href}
                      className="text-foreground/80 hover:text-primary font-medium py-2"
                      onClick={() => setIsOpen(false)}
                      whileHover={{ x: 10 }}
                      data-testid={`mobile-nav-${link.name.toLowerCase()}`}
                    >
                      {link.name}
                    </motion.a>
                  )
                ))}
                <Link to="/menu" onClick={() => setIsOpen(false)}>
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full"
                    data-testid="mobile-order-food-btn"
                  >
                    <Utensils className="w-4 h-4 mr-2" />
                    Order Food
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default Navbar;
