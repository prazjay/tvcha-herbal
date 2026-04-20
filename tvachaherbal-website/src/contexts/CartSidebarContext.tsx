import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface CartSidebarContextValue {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CartSidebarContext = createContext<CartSidebarContextValue | null>(null);

export function CartSidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((o) => !o), []);
  return (
    <CartSidebarContext.Provider value={{ isOpen, openCart, closeCart, toggleCart }}>
      {children}
    </CartSidebarContext.Provider>
  );
}

export function useCartSidebar(): CartSidebarContextValue {
  const ctx = useContext(CartSidebarContext);
  if (!ctx) throw new Error("useCartSidebar must be used within CartSidebarProvider");
  return ctx;
}
