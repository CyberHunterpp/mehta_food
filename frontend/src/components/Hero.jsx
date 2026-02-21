import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Phone, Truck, Clock } from "lucide-react";
import { restaurantInfo } from "../data/menuData";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <section
      ref={ref}
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      data-testid="hero-section"
    >
      {/* Parallax Background */}
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1920')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70" />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ opacity }}
        className="relative z-10 container mx-auto px-4 md:px-6 lg:px-8 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* Badges */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <Badge
              className="bg-primary/90 text-primary-foreground px-4 py-2 text-sm font-medium"
              data-testid="free-delivery-badge"
            >
              <Truck className="w-4 h-4 mr-2" />
              Free Delivery
            </Badge>
            <Badge
              className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 text-sm font-medium border border-white/30"
              data-testid="min-order-badge"
            >
              Min Order: {restaurantInfo.minOrder}
            </Badge>
          </div>

          {/* Restaurant Name */}
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4 font-['Playfair_Display'] tracking-tight"
            data-testid="hero-title"
          >
            {restaurantInfo.name}
          </h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl md:text-2xl lg:text-3xl text-white/90 mb-2 font-light italic"
            data-testid="hero-tagline"
          >
            {restaurantInfo.tagline}
          </motion.p>

          {/* Services */}
          <p className="text-base md:text-lg text-white/70 mb-8">
            Breakfast • Lunch • Dinner • Fast Food
          </p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link to="/menu">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 py-6 text-lg font-semibold shadow-lg"
                  data-testid="explore-menu-btn"
                >
                  Explore Menu
                </Button>
              </motion.div>
            </Link>
            <motion.a
              href={`tel:${restaurantInfo.phone.replace(/\s/g, "")}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-secondary rounded-full px-8 py-6 text-lg font-semibold bg-transparent"
                data-testid="call-now-btn"
              >
                <Phone className="w-5 h-5 mr-2" />
                {restaurantInfo.phone}
              </Button>
            </motion.a>
          </motion.div>

          {/* Timing Badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-10 flex justify-center"
          >
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-5 py-2 border border-white/20">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-white/90 text-sm">
                Open: {restaurantInfo.timings}
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2"
        >
          <motion.div className="w-1.5 h-1.5 bg-white rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
