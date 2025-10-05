import { useState } from 'react';
import { message } from 'antd';

export default function useCart() {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === product._id);
      if (existing) return prev.map(i => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...product, quantity: 1 }];
    });
    message.success(`${product.name} added to cart!`);
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i._id !== id));
  const count = cart.reduce((s, i) => s + i.quantity, 0);

  return { cart, addToCart, removeFromCart, count, setCart };
}
