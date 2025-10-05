import React from 'react';
import { Drawer, Button } from 'antd';

export default function CartDrawer({ open, onClose, cart, onRemove, onCheckout }) {
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  return (
    <Drawer title="Shopping Cart" placement="right" onClose={onClose} open={open} width={360}>
      {cart.length === 0 ? (
        <div>Your cart is empty.</div>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {cart.map(item => (
              <li key={item._id} style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ flex: 1 }}>{item.name} (x{item.quantity})</span>
                <span>${item.price.toFixed(2)}</span>
                <Button type="link" danger size="small" onClick={() => onRemove(item._id)}>Remove</Button>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 12, fontWeight: 600 }}>Total: ${total.toFixed(2)}</div>
          <Button type="primary" block style={{ marginTop: 12 }} onClick={onCheckout}>Checkout</Button>
        </>
      )}
    </Drawer>
  );
}
