import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Utensils, Truck, Clock } from "lucide-react";
import { restaurantInfo } from "../data/menuData";

const About = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section
      id="about"
      ref={ref}
      className="py-20 md:py-28 bg-muted/50"
      data-testid="about-section"
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Section Label */}
          <motion.span
            variants={itemVariants}
            className="text-primary font-semibold text-sm uppercase tracking-widest"
          >
            About Us
          </motion.span>

          {/* Heading */}
          <motion.h2
            variants={itemVariants}
            className="text-3xl md:text-5xl font-bold text-secondary mt-4 mb-6 font-['Playfair_Display']"
            data-testid="about-title"
          >
            Welcome to {restaurantInfo.name}
          </motion.h2>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-base md:text-lg text-muted-foreground leading-relaxed mb-8"
            data-testid="about-description"
          >
            Nestled in the scenic hills of Shimla, <strong>{restaurantInfo.name}</strong> is your
            one-stop destination for delicious food. We serve a diverse menu featuring{" "}
            <strong>Breakfast, Lunch, Dinner, and Fast Food</strong> — from authentic North Indian
            curries and crispy South Indian dosas to sizzling Chinese and cheesy pizzas. Our
            commitment to quality ingredients and quick service makes us the favorite choice for
            students and families alike.
          </motion.p>

          {/* Info Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10"
          >
            {/* Card 1 - Menu */}
            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-card rounded-xl p-6 shadow-md border border-border/50"
              data-testid="about-card-menu"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Utensils className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">Diverse Menu</h3>
              <p className="text-muted-foreground text-sm">
                From Indian to Chinese, Pizza to Momos — we have something for everyone!
              </p>
            </motion.div>

            {/* Card 2 - Delivery */}
            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-card rounded-xl p-6 shadow-md border border-border/50"
              data-testid="about-card-delivery"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">Free Delivery</h3>
              <p className="text-muted-foreground text-sm">
                Free delivery on orders above {restaurantInfo.minOrder}. Call{" "}
                <strong>{restaurantInfo.phone}</strong>
              </p>
            </motion.div>

            {/* Card 3 - Timings */}
            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-card rounded-xl p-6 shadow-md border border-border/50"
              data-testid="about-card-timing"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">Open Daily</h3>
              <p className="text-muted-foreground text-sm">
                We're open from <strong>{restaurantInfo.timings}</strong> — serving you fresh food
                all day!
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
