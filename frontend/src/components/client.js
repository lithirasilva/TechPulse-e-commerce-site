export const API_BASE = 'http://localhost:5000';

export async function getProducts() {
  const res = await fetch(`${API_BASE}/products`);
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

export async function login(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' }, 
    body: JSON.stringify(payload),
    credentials: 'include' // Important for cookies
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function register(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' }, 
    body: JSON.stringify(payload),
    credentials: 'include' // Important for cookies
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data;
}

export async function placeOrder(order) {
  const res = await fetch(`${API_BASE}/orders`, { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' }, 
    body: JSON.stringify(order),
    credentials: 'include' // Important for auth
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Order failed');
  return data;
}