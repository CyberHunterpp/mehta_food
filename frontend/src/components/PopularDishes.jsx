import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { popularDishes, restaurantInfo } from "../data/menuData";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Phone } from "lucide-react";
import { toast } from "sonner";

const PopularDishes = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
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

  const handleOrderClick = (dishName) => {
    toast.success(`Call ${restaurantInfo.phone} to order ${dishName}!`, {
      description: "Our team will be happy to take your order.",
      duration: 4000,
    });
  };

  return (
    <section
      id="popular"
      ref={ref}
      className="py-20 md:py-28 bg-muted/30"
      data-testid="popular-dishes-section"
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            className="text-primary font-semibold text-sm uppercase tracking-widest"
          >
            Favorites
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold text-secondary mt-4 mb-4 font-['Playfair_Display']"
            data-testid="popular-title"
          >
            Popular Dishes
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto"
          >
            Our most loved dishes — handpicked by our customers!
          </motion.p>
        </div>

        {/* Dishes Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {popularDishes.map((dish) => (
            <motion.div
              key={dish.id}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="bg-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-border/50"
              data-testid={`dish-card-${dish.id}`}
            >
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
                {/* Tag Badge */}
                <Badge
                  className="absolute top-3 left-3 bg-accent text-accent-foreground text-xs font-medium"
                  data-testid={`dish-tag-${dish.id}`}
                >
                  {dish.tag}
                </Badge>
                {/* Veg/Non-Veg Badge */}
                <div
                  className={`absolute top-3 right-3 w-5 h-5 rounded border-2 flex items-center justify-center ${
                    dish.type === "veg"
                      ? "border-green-600 bg-white"
                      : "border-red-600 bg-white"
                  }`}
                  data-testid={`dish-type-${dish.id}`}
                >
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      dish.type === "veg" ? "bg-green-600" : "bg-red-600"
                    }`}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-lg text-foreground mb-1 font-['Playfair_Display']">
                  {dish.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                  {dish.description}
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xl font-bold text-primary">{dish.price}</span>
                    {dish.fullPrice && (
                      <span className="text-sm text-muted-foreground ml-2">
                        / {dish.fullPrice}
                      </span>
                    )}
                  </div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      size="sm"
                      className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-4"
                      onClick={() => handleOrderClick(dish.name)}
                      data-testid={`order-btn-${dish.id}`}
                    >
                      Order Now
                    </Button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5 }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground mb-4">
            Want to explore our full menu? Give us a call!
          </p>
          <motion.a
            href={`tel:${restaurantInfo.phone.replace(/\s/g, "")}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              size="lg"
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-full px-8"
              data-testid="call-for-menu-btn"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call {restaurantInfo.phone}
            </Button>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default PopularDishes;
