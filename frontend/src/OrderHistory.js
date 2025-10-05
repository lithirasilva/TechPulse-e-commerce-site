import React, { useEffect, useState } from 'react';

function OrderHistory({ username }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    fetch(`http://localhost:5000/orders/${username}`)
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      });
  }, [username]);

  if (!username) return null;
  if (loading) return <div>Loading order history...</div>;
  if (orders.length === 0) return <div>No orders found.</div>;

  return (
    <div style={{ marginBottom: 24, border: '1px solid #ccc', padding: 12 }}>
      <h3>Order History</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {orders.map(order => (
          <li key={order._id} style={{ marginBottom: 12 }}>
            <div><strong>Order ID:</strong> {order._id}</div>
            <div><strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</div>
            <div><strong>Total:</strong> ${order.total.toFixed(2)}</div>
            <div>
              <strong>Products:</strong>
              <ul>
                {order.products.map((p, idx) => (
                  <li key={idx}>
                    Product ID: {p.productId} (x{p.quantity})
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default OrderHistory;
