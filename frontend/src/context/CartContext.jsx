import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  const addItem = (item) =>
    setItems((prev) => {
      const i = prev.findIndex(
        (x) => x.product === item.product && x.tenureMonths === item.tenureMonths
      );
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], quantity: copy[i].quantity + item.quantity };
        return copy;
      }
      return [...prev, item];
    });

  const removeItem = (product, tenureMonths) =>
    setItems((prev) =>
      prev.filter((x) => !(x.product === product && x.tenureMonths === tenureMonths))
    );

  const clearCart = () => setItems([]);

  const totalRent = items.reduce((s, i) => s + i.monthlyRent * i.quantity, 0);
  const totalDeposit = items.reduce((s, i) => s + i.securityDeposit * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, clearCart, totalRent, totalDeposit, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);