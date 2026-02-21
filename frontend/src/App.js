import { motion } from "framer-motion";
import { Toaster } from "sonner";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Categories from "./components/Categories";
import PopularDishes from "./components/PopularDishes";
import WhyChooseUs from "./components/WhyChooseUs";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import MobileCTA from "./components/MobileCTA";
import "./App.css";

function App() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="App"
      data-testid="app-container"
    >
      <Toaster 
        position="top-center" 
        richColors 
        toastOptions={{
          style: {
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--foreground))',
          },
        }}
      />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Categories />
        <PopularDishes />
        <WhyChooseUs />
        <Contact />
      </main>
      <Footer />
      <MobileCTA />
    </motion.div>
  );
}

export default App;
