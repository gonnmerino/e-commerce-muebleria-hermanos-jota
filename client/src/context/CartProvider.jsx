import { useState, useEffect } from 'react';
import { CartContext } from './CartContext';
import { fetchProducts } from '../services/api';

const CART_KEY = 'carrito';

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function syncWithCatalog(items, products) {
  const byId = new Map(products.map((product) => [product._id, product]));
  return items
    .filter((item) => byId.has(item._id))
    .map((item) => ({ ...byId.get(item._id), quantity: item.quantity }));
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      return;
    }
  }, [items]);

  useEffect(() => {
    let ignore = false;

    fetchProducts()
      .then((products) => {
        if (!ignore) setItems((prev) => syncWithCatalog(prev, products));
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const addItem = (product) => {
    setItems((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, quantity) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((item) => item._id !== id)
        : prev.map((item) => (item._id === id ? { ...item, quantity } : item)),
    );
  };

  const removeItem = (id) => updateQuantity(id, 0);

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext
      value={{
        items,
        itemCount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext>
  );
}
