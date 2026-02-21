import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { MapPin, Phone, Clock, Mail } from "lucide-react";
import { restaurantInfo } from "../data/menuData";
import { Button } from "./ui/button";

const Contact = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <section
      id="contact"
      ref={ref}
      className="py-20 md:py-28 bg-background"
      data-testid="contact-section"
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            className="text-primary font-semibold text-sm uppercase tracking-widest"
          >
            Get In Touch
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold text-secondary mt-4 mb-4 font-['Playfair_Display']"
            data-testid="contact-title"
          >
            Contact Us
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto"
          >
            Visit us or call for orders — we're always happy to serve you!
          </motion.p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12"
        >
          {/* Contact Info */}
          <motion.div variants={itemVariants} className="space-y-6">
            {/* Address Card */}
            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-start gap-4 p-4 bg-card rounded-xl border border-border/50 shadow-sm"
              data-testid="contact-address"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground mb-1">Location</h3>
                <p className="text-muted-foreground">{restaurantInfo.location}</p>
              </div>
            </motion.div>

            {/* Phone Card */}
            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-start gap-4 p-4 bg-card rounded-xl border border-border/50 shadow-sm"
              data-testid="contact-phone"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground mb-1">Phone</h3>
                <a
                  href={`tel:${restaurantInfo.phone.replace(/\s/g, "")}`}
                  className="text-primary hover:underline font-medium text-lg"
                >
                  {restaurantInfo.phone}
                </a>
                <p className="text-muted-foreground text-sm mt-1">Free delivery on orders above {restaurantInfo.minOrder}</p>
              </div>
            </motion.div>

            {/* Timings Card */}
            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-start gap-4 p-4 bg-card rounded-xl border border-border/50 shadow-sm"
              data-testid="contact-timings"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground mb-1">Opening Hours</h3>
                <p className="text-muted-foreground">Open Daily</p>
                <p className="text-primary font-semibold">{restaurantInfo.timings}</p>
              </div>
            </motion.div>

            {/* CTA Button */}
            <motion.a
              href={`tel:${restaurantInfo.phone.replace(/\s/g, "")}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="block"
            >
              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full py-6 text-lg font-semibold shadow-lg"
                data-testid="contact-call-btn"
              >
                <Phone className="w-5 h-5 mr-2" />
                Call to Order: {restaurantInfo.phone}
              </Button>
            </motion.a>
          </motion.div>

          {/* Map */}
          <motion.div
            variants={itemVariants}
            className="h-[400px] md:h-full min-h-[400px] rounded-xl overflow-hidden shadow-lg border border-border/50"
            data-testid="contact-map"
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3419.6839380889!2d77.0902!3d31.1041!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390578b0c4eb3c3f%3A0x3e3e3e3e3e3e3e3e!2sSummer%20Hill%2C%20Shimla%2C%20Himachal%20Pradesh!5e0!3m2!1sen!2sin!4v1234567890"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Mehta Food Hub Location"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
