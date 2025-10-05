// import 'antd/dist/reset.css';
// import React, { useEffect, useMemo, useState } from 'react';
// import { Layout, Modal, Descriptions, message } from 'antd';
// import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
// import AppHeader from './components/AppHeader';
// import CartDrawer from './components/CartDrawer';
// import ShopPage from './components/ShopPage';
// import SearchPage from './components/SearchPage';
// import ContactPage from './components/ContactPage';
// import CheckoutPage from './components/CheckoutPage';
// import OrdersPage from './components/OrdersPage';
// import SiteFooter from './components/SiteFooter';
// import AuthModal from './components/AuthModal';
// import useCart from './components/useCart';
// import { placeOrder } from './components/client';

// const { Content, Footer } = Layout;

// function AppShell() {
//   const [user, setUser] = useState(null);
//   const { cart, addToCart, removeFromCart, count, setCart } = useCart();
//   const [cartOpen, setCartOpen] = useState(false);
//   const [products, setProducts] = useState([]);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [productModal, setProductModal] = useState(false);
//   const [authOpen, setAuthOpen] = useState(false);

//   const navigate = useNavigate();
//   const location = useLocation();

//   // Rehydrate user session on app start
//   useEffect(() => {
//     fetch('http://localhost:5000/auth/me', { credentials: 'include' })
//       .then(res => res.ok ? res.json() : Promise.reject())
//       .then(data => {
//         if (data?.ok && data.user) {
//           setUser(data.user.username || data.user);
//         }
//       })
//       .catch(() => setUser(null));
//   }, []);

//   useEffect(() => {
//     fetch('http://localhost:5000/products')
//       .then(res => res.json())
//       .then(data => {
//         // Handle new API response format
//         if (data.products && Array.isArray(data.products)) {
//           setProducts(data.products);
//         } else if (Array.isArray(data)) {
//           setProducts(data);
//         } else {
//           setProducts([]);
//         }
//       })
//       .catch(() => {
//         message.error('Failed to load products');
//         setProducts([]);
//       });
//   }, []);

//   const categoriesFromProducts = useMemo(() => {
//     const set = new Set((products || []).map(p => (p.category || '').toLowerCase()).filter(Boolean));
//     return Array.from(set);
//   }, [products]);

//   const requestAuthThen = (nextPath) => {
//     if (!user) {
//       setAuthOpen(true);
//       const listener = (e) => {
//         if (e.detail === 'authed') {
//           navigate(nextPath);
//           window.removeEventListener('user-authed', listener);
//         }
//       };
//       window.addEventListener('user-authed', listener);
//       return false;
//     }
//     return true;
//   };

//   const goCheckout = () => {
//     if (requestAuthThen('/checkout')) {
//       navigate('/checkout');
//     }
//   };

//   const openDetails = (p) => { setSelectedProduct(p); setProductModal(true); };
//   const closeDetails = () => { setProductModal(false); setSelectedProduct(null); };

//   const doSearch = (q) => {
//     const query = q?.trim() || '';
//     navigate(`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`);
//   };
//   const chooseCategory = (cat) => {
//     navigate(`/search?category=${encodeURIComponent(cat)}`);
//   };

//   const handlePlaceOrder = async (shipping) => {
//     if (!user) {
//       setAuthOpen(true);
//       return { ok: false };
//     }
//     const order = {
//       user,
//       products: cart.map(i => ({ productId: i._id, quantity: i.quantity })),
//       total: cart.reduce((s, i) => s + i.price * i.quantity, 0),
//       shipping
//     };
//     try {
//       const res = await placeOrder(order);
//       message.success('Order placed successfully!');
//       setCart([]);
//       return { ok: true, order: res.order || order };
//     } catch {
//       message.error('Error placing order.');
//       return { ok: false };
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       await fetch('http://localhost:5000/auth/logout', { method: 'POST', credentials: 'include' });
//       setUser(null);
//     } catch {
//       message.error('Logout failed');
//     }
//   };

//   return (
//     <Layout style={{ minHeight: '100vh', background: '#fafafa', overflowX: 'hidden' }}>
//       <AppHeader
//         user={user}
//         cartCount={count}
//         onOpenCart={() => setCartOpen(true)}
//         onLogout={handleLogout}
//         onSearch={doSearch}
//         onCategory={chooseCategory}
//         categories={categoriesFromProducts}
//         onShowAuth={() => setAuthOpen(true)}
//         onGoOrders={() => {
//           if (requestAuthThen('/orders')) navigate('/orders');
//         }}
//       />

//       <Content style={{ padding: '24px 0' }}>
//         <Routes>
//           <Route path="/" element={
//             <ShopPage
//               user={user}
//               products={products}
//               onSelectProduct={openDetails}
//               onAddToCart={addToCart}
//             />
//           } />
//           <Route path="/search" element={
//             <SearchPage
//               products={products}
//               onSelectProduct={openDetails}
//               onAddToCart={addToCart}
//             />
//           } />
//           <Route path="/contact" element={<ContactPage />} />
//           <Route path="/checkout" element={
//             <CheckoutPage
//               user={user}
//               cart={cart}
//               onRemove={removeFromCart}
//               onPlaceOrder={handlePlaceOrder}
//             />
//           } />
//           <Route path="/orders" element={
//             <OrdersPage user={user} />
//           } />
//           <Route path="*" element={<ShopPage user={user} products={products} onSelectProduct={openDetails} onAddToCart={addToCart} />} />
//         </Routes>

//         <Modal
//           open={productModal}
//           title={selectedProduct ? selectedProduct.name : ''}
//           onCancel={closeDetails}
//           footer={[
//             selectedProduct && (
//               <button
//                 key="add"
//                 className="ant-btn ant-btn-primary"
//                 onClick={() => { addToCart(selectedProduct); closeDetails(); }}
//               >Add to Cart</button>
//             ),
//             <button key="close" className="ant-btn" onClick={closeDetails}>Close</button>
//           ]}
//         >
//           {selectedProduct && (
//             <Descriptions column={1} bordered size="small">
//               <Descriptions.Item label="Brand">{selectedProduct.brand}</Descriptions.Item>
//               <Descriptions.Item label="Price">${selectedProduct.price?.toFixed(2)}</Descriptions.Item>
//               <Descriptions.Item label="Warranty">{selectedProduct.warranty || '—'}</Descriptions.Item>
//               <Descriptions.Item label="Features">
//                 <ul style={{ paddingLeft: 16, margin: 0 }}>
//                   {(selectedProduct.features || []).map((f, i) => <li key={i}>{f}</li>)}
//                 </ul>
//               </Descriptions.Item>
//               <Descriptions.Item label="Description">{selectedProduct.description || '—'}</Descriptions.Item>
//             </Descriptions>
//           )}
//         </Modal>

//         <CartDrawer
//           open={cartOpen}
//           onClose={() => setCartOpen(false)}
//           cart={cart}
//           onRemove={removeFromCart}
//           onCheckout={goCheckout}
//         />
//       </Content>

//       <Footer style={{ padding: 0, background: 'transparent' }}>
//         <SiteFooter />
//       </Footer>

//       <AuthModal
//         open={authOpen}
//         onClose={() => setAuthOpen(false)}
//         onAuthed={(username) => {
//           setUser(username);
//           setAuthOpen(false);
//           window.dispatchEvent(new CustomEvent('user-authed', { detail: 'authed' }));
//         }}
//       />
//     </Layout>
//   );
// }

// export default function App() {
//   return (
//     <Router>
//       <AppShell />
//     </Router>
//   );
// }

import 'antd/dist/reset.css';
import React, { useEffect, useMemo, useState } from 'react';
import { Layout, Modal, Descriptions, message } from 'antd';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import AppHeader from './components/AppHeader';
import CartDrawer from './components/CartDrawer';
import ShopPage from './components/ShopPage';
import SearchPage from './components/SearchPage';
import ContactPage from './components/ContactPage';
import CheckoutPage from './components/CheckoutPage';
import OrdersPage from './components/OrdersPage';
import SiteFooter from './components/SiteFooter';
import AuthModal from './components/AuthModal';
import AdminDashboard from './components/AdminDashboard';
import UserProfilePage from './components/UserProfilePage';
import WishlistPage from './WishListPage';
import OrderDetailsPage from './components/OrderDetailsPage';
import useCart from './components/useCart';
import { placeOrder } from './components/client';

const { Content, Footer } = Layout;

function AppShell() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const { cart, addToCart, removeFromCart, count, setCart } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productModal, setProductModal] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Rehydrate user session
  useEffect(() => {
    fetch('http://localhost:5000/auth/me', { credentials: 'include' })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        if (data?.ok && data.user) {
          setUser(data.user.username || data.user);
          setUserRole(data.user.role);
        }
      })
      .catch(() => {
        setUser(null);
        setUserRole(null);
      });
  }, []);

  useEffect(() => {
    fetch('http://localhost:5000/products')
      .then(res => res.json())
      .then(data => {
        if (data.products && Array.isArray(data.products)) {
          setProducts(data.products);
        } else if (Array.isArray(data)) {
          setProducts(data);
        } else {
          setProducts([]);
        }
      })
      .catch(() => {
        message.error('Failed to load products');
        setProducts([]);
      });
  }, []);

  const categoriesFromProducts = useMemo(() => {
    const set = new Set((products || []).map(p => (p.category || '').toLowerCase()).filter(Boolean));
    return Array.from(set);
  }, [products]);

  const requestAuthThen = (nextPath) => {
    if (!user) {
      setAuthOpen(true);
      const listener = (e) => {
        if (e.detail === 'authed') {
          navigate(nextPath);
          window.removeEventListener('user-authed', listener);
        }
      };
      window.addEventListener('user-authed', listener);
      return false;
    }
    return true;
  };

  const goCheckout = () => {
    if (requestAuthThen('/checkout')) {
      navigate('/checkout');
    }
  };

  const openDetails = (p) => { setSelectedProduct(p); setProductModal(true); };
  const closeDetails = () => { setProductModal(false); setSelectedProduct(null); };

  const doSearch = (q) => {
    const query = q?.trim() || '';
    navigate(`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };
  
  const chooseCategory = (cat) => {
    navigate(`/search?category=${encodeURIComponent(cat)}`);
  };

  const handlePlaceOrder = async (shipping) => {
    if (!user) {
      setAuthOpen(true);
      return { ok: false };
    }
    const order = {
      user,
      products: cart.map(i => ({ productId: i._id, quantity: i.quantity })),
      total: cart.reduce((s, i) => s + i.price * i.quantity, 0),
      shipping
    };
    try {
      const res = await placeOrder(order);
      message.success('Order placed successfully!');
      setCart([]);
      return { ok: true, order: res.order || order };
    } catch {
      message.error('Error placing order.');
      return { ok: false };
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5000/auth/logout', { method: 'POST', credentials: 'include' });
      setUser(null);
      setUserRole(null);
      navigate('/');
      message.success('Logged out successfully');
    } catch {
      message.error('Logout failed');
    }
  };

  const handleAuthed = (username, role) => {
    setUser(username);
    setUserRole(role);
    setAuthOpen(false);
    window.dispatchEvent(new CustomEvent('user-authed', { detail: 'authed' }));
  };

  // If user is admin and on admin route, show admin dashboard only
  if (userRole === 'admin' && location.pathname.startsWith('/admin')) {
    return <AdminDashboard user={{ username: user, role: userRole }} onLogout={handleLogout} />;
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#fafafa', overflowX: 'hidden' }}>
      <AppHeader
        user={user}
        userRole={userRole}
        cartCount={count}
        onOpenCart={() => setCartOpen(true)}
        onLogout={handleLogout}
        onSearch={doSearch}
        onCategory={chooseCategory}
        categories={categoriesFromProducts}
        onShowAuth={() => setAuthOpen(true)}
        onGoOrders={() => {
          if (requestAuthThen('/orders')) navigate('/orders');
        }}
        onGoProfile={() => {
          if (requestAuthThen('/profile')) navigate('/profile');
        }}
        onGoWishlist={() => {
          if (requestAuthThen('/wishlist')) navigate('/wishlist');
        }}
        onGoAdmin={() => navigate('/admin')}
      />

      <Content style={{ padding: '24px 0' }}>
        <Routes>
          <Route path="/" element={
            <ShopPage
              user={user}
              products={products}
              onSelectProduct={openDetails}
              onAddToCart={addToCart}
            />
          } />
          <Route path="/search" element={
            <SearchPage
              user={user}
              onSelectProduct={openDetails}
              onAddToCart={addToCart}
            />
          } />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/checkout" element={
            <CheckoutPage
              user={user}
              cart={cart}
              onRemove={removeFromCart}
              onPlaceOrder={handlePlaceOrder}
            />
          } />
          <Route path="/orders" element={
            <OrdersPage user={user} />
          } />
          <Route path="/orders/:orderId" element={
            <OrderDetailsPage user={user} />
          } />
          <Route path="/profile" element={
            <UserProfilePage user={user} />
          } />
          <Route path="/wishlist" element={
            <WishlistPage user={user} onAddToCart={addToCart} />
          } />
          <Route path="/admin/*" element={
            <AdminDashboard user={{ username: user, role: userRole }} onLogout={handleLogout} />
          } />
          <Route path="*" element={
            <ShopPage user={user} products={products} onSelectProduct={openDetails} onAddToCart={addToCart} />
          } />
        </Routes>

        <Modal
          open={productModal}
          title={selectedProduct ? selectedProduct.name : ''}
          onCancel={closeDetails}
          footer={[
            selectedProduct && (
              <button
                key="add"
                className="ant-btn ant-btn-primary"
                onClick={() => { addToCart(selectedProduct); closeDetails(); }}
                disabled={selectedProduct.stock === 0}
              >
                {selectedProduct.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            ),
            <button key="close" className="ant-btn" onClick={closeDetails}>Close</button>
          ]}
        >
          {selectedProduct && (
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Brand">{selectedProduct.brand}</Descriptions.Item>
              <Descriptions.Item label="Price">${selectedProduct.price?.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Stock">
                {selectedProduct.stock > 0 ? (
                  <span style={{ color: selectedProduct.stock < 10 ? '#faad14' : '#52c41a' }}>
                    {selectedProduct.stock} available
                  </span>
                ) : (
                  <span style={{ color: '#ff4d4f' }}>Out of stock</span>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Warranty">{selectedProduct.warranty || '—'}</Descriptions.Item>
              {selectedProduct.averageRating > 0 && (
                <Descriptions.Item label="Rating">
                  ⭐ {selectedProduct.averageRating.toFixed(1)} ({selectedProduct.reviewCount} reviews)
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Features">
                <ul style={{ paddingLeft: 16, margin: 0 }}>
                  {(selectedProduct.features || []).map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </Descriptions.Item>
              <Descriptions.Item label="Description">{selectedProduct.description || '—'}</Descriptions.Item>
            </Descriptions>
          )}
        </Modal>

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          onRemove={removeFromCart}
          onCheckout={goCheckout}
        />
      </Content>

      <Footer style={{ padding: 0, background: 'transparent' }}>
        <SiteFooter />
      </Footer>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthed={handleAuthed}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}