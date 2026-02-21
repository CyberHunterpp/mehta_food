import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import useCartStore from "../store/cartStore";

const CartDrawer = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeItem, getTotalPrice, clearCart } = useCartStore();
  const totalPrice = getTotalPrice();
  const minOrder = 500;
  const canCheckout = totalPrice >= minOrder;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
            data-testid="cart-backdrop"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background shadow-2xl z-50 flex flex-col"
            data-testid="cart-drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-xl font-bold text-foreground font-['Playfair_Display']">
                Your Cart
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-full transition-colors"
                data-testid="close-cart-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag className="w-16 h-16 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    Your cart is empty
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Add some delicious items to get started!
                  </p>
                  <Button onClick={onClose} className="rounded-full">
                    Browse Menu
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className="flex gap-3 bg-card p-3 rounded-xl border border-border/50"
                      data-testid={`cart-item-${item.id}`}
                    >
                      {/* Image */}
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      
                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-foreground">{item.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <div
                                className={`w-4 h-4 rounded border flex items-center justify-center ${
                                  item.isVeg ? "border-green-600" : "border-red-600"
                                }`}
                              >
                                <div
                                  className={`w-2 h-2 rounded-full ${
                                    item.isVeg ? "bg-green-600" : "bg-red-600"
                                  }`}
                                />
                              </div>
                              <span className="text-sm text-muted-foreground">
                                ₹{item.price}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1 text-destructive hover:bg-destructive/10 rounded-full transition-colors"
                            data-testid={`remove-item-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2 bg-muted rounded-full p-1">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center bg-background rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                              data-testid={`decrease-qty-${item.id}`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center bg-background rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                              data-testid={`increase-qty-${item.id}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-semibold text-primary">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {/* Clear Cart */}
                  {items.length > 0 && (
                    <button
                      onClick={clearCart}
                      className="w-full text-center text-sm text-destructive hover:underline py-2"
                      data-testid="clear-cart-btn"
                    >
                      Clear Cart
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border p-4 space-y-4">
                {/* Subtotal */}
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-bold text-lg">₹{totalPrice}</span>
                </div>
                
                {/* Minimum Order Warning */}
                {!canCheckout && (
                  <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm">
                    Add ₹{minOrder - totalPrice} more to reach minimum order of ₹{minOrder}
                  </div>
                )}
                
                {/* Checkout Button */}
                <Link to="/checkout" onClick={onClose}>
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full py-6 text-lg font-semibold"
                    disabled={!canCheckout}
                    data-testid="proceed-to-checkout-btn"
                  >
                    Proceed to Order • ₹{totalPrice}
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
