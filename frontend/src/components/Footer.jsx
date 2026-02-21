import { motion } from "framer-motion";
import { Phone, MapPin, Clock, Facebook, Instagram, Twitter } from "lucide-react";
import { restaurantInfo, navLinks } from "../data/menuData";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-secondary text-secondary-foreground pt-16 pb-6" data-testid="footer">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div>
            <motion.h3
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="text-2xl font-bold text-white mb-4 font-['Playfair_Display']"
            >
              {restaurantInfo.name}
            </motion.h3>
            <p className="text-white/70 text-sm mb-4 italic">
              "{restaurantInfo.tagline}"
            </p>
            <p className="text-white/60 text-sm">
              Serving delicious food since 2015. Your favorite destination for Indian, Chinese, and Fast Food in Shimla.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <motion.a
                    href={link.href}
                    whileHover={{ x: 5 }}
                    className="text-white/70 hover:text-primary transition-colors text-sm"
                    data-testid={`footer-link-${link.name.toLowerCase()}`}
                  >
                    {link.name}
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-white/70 text-sm">{restaurantInfo.location}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                <a
                  href={`tel:${restaurantInfo.phone.replace(/\s/g, "")}`}
                  className="text-white/70 hover:text-primary transition-colors text-sm"
                >
                  {restaurantInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-white/70 text-sm">{restaurantInfo.timings}</span>
              </li>
            </ul>
          </div>

          {/* Social & Order */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Follow Us</h4>
            <div className="flex gap-3 mb-6">
              <motion.a
                href="#"
                whileHover={{ scale: 1.1, y: -2 }}
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                data-testid="social-facebook"
              >
                <Facebook className="w-5 h-5 text-white" />
              </motion.a>
              <motion.a
                href="#"
                whileHover={{ scale: 1.1, y: -2 }}
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                data-testid="social-instagram"
              >
                <Instagram className="w-5 h-5 text-white" />
              </motion.a>
              <motion.a
                href="#"
                whileHover={{ scale: 1.1, y: -2 }}
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                data-testid="social-twitter"
              >
                <Twitter className="w-5 h-5 text-white" />
              </motion.a>
            </div>
            <div className="bg-primary/20 rounded-lg p-4 border border-primary/30">
              <p className="text-white font-medium text-sm mb-1">Free Delivery</p>
              <p className="text-white/70 text-xs">Min. order: {restaurantInfo.minOrder}</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/50 text-sm text-center md:text-left">
              © {currentYear} {restaurantInfo.name}. All rights reserved.
            </p>
            <p className="text-white/50 text-sm">
              Made with ❤️ in Shimla
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
