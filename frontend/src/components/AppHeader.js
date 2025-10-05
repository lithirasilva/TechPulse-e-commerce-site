// import React, { useEffect, useRef, useState } from 'react';
// import { Layout, Menu, Button, Badge, Input, Dropdown } from 'antd';
// import { ShoppingCartOutlined, LoginOutlined, SearchOutlined, ArrowRightOutlined, UserOutlined, AppstoreOutlined, CloseOutlined } from '@ant-design/icons';
// import { useNavigate, useLocation } from 'react-router-dom';

// const { Header } = Layout;

// export default function AppHeader({
//   user,
//   cartCount = 0,
//   onOpenCart,
//   onLogout,
//   onSearch,
//   onCategory,
//   categories = [],
//   onShowAuth,
//   onGoOrders
// }) {
//   const [query, setQuery] = useState('');
//   const [showMega, setShowMega] = useState(false);
//   const [showSearch, setShowSearch] = useState(false);
//   const megaRef = useRef(null);
//   const searchRef = useRef(null);
//   const navigate = useNavigate();
//   const { pathname } = useLocation();

//   // Sticky shadow on scroll
//   const [elevated, setElevated] = useState(false);
//   useEffect(() => {
//     const onScroll = () => setElevated(window.scrollY > 2);
//     onScroll();
//     window.addEventListener('scroll', onScroll);
//     return () => window.removeEventListener('scroll', onScroll);
//   }, []);

//   // Close mega on outside click or Escape
//   useEffect(() => {
//     if (!showMega) return;
//     const onDown = (e) => {
//       if (e.key === 'Escape') setShowMega(false);
//     };
//     const onClick = (e) => {
//       if (megaRef.current && !megaRef.current.contains(e.target)) setShowMega(false);
//     };
//     document.addEventListener('keydown', onDown);
//     document.addEventListener('mousedown', onClick);
//     return () => {
//       document.removeEventListener('keydown', onDown);
//       document.removeEventListener('mousedown', onClick);
//     };
//   }, [showMega]);

//   // Focus search input when opened
//   useEffect(() => {
//     if (showSearch) setTimeout(() => searchRef.current?.focus(), 150);
//   }, [showSearch]);

//   const submitSearch = () => {
//     const q = query.trim();
//     navigate(`/search${q ? `?q=${encodeURIComponent(q)}` : ''}`);
//     onSearch?.(q);
//     setShowSearch(false);
//   };

//   const userMenu = {
//     items: [
//       { key: 'orders', label: 'My Orders', onClick: onGoOrders },
//       { key: 'logout', label: 'Logout', onClick: onLogout }
//     ]
//   };

//   const Nav = (
//     <Menu
//       mode="horizontal"
//       selectedKeys={[pathname]}
//       style={{ borderBottom: 'none', background: 'transparent', display: 'flex', gap: 6 }}
//       onClick={({ key }) => navigate(key)}
//       items={[
//         { key: '/', label: 'Home' },
//         { key: '/search', label: 'Shop' },
//         { key: '/contact', label: 'Contact' },
//       ]}
//     />
//   );

//   return (
//     <Header style={{
//       display: 'flex',
//       alignItems: 'center',
//       gap: 16,
//       background: 'rgba(255,255,255,0.9)',
//       backdropFilter: 'saturate(180%) blur(6px)',
//       borderBottom: '1px solid #eef0f2',
//       position: 'sticky',
//       top: 0,
//       zIndex: 100,
//       boxShadow: elevated ? '0 6px 24px rgba(0,0,0,0.06)' : 'none',
//       transition: 'box-shadow .2s ease'
//     }}>
//       {/* Brand */}
//       <div
//   style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginRight: 4 }}
//   onClick={() => navigate('/')}
// >
//   <img
//     src="unnamed.png"
//     alt="TechPulse"
//     height={40}
//     style={{ display: 'block', width: 'auto' }}
//   />
// </div>
//       {/* Categories trigger */}
//       <div style={{ position: 'relative' }}>
//         <Button
//           type="text"
//           icon={<AppstoreOutlined />}
//           onMouseEnter={() => setShowMega(true)}
//           aria-expanded={showMega}
//           aria-haspopup="menu"
//           style={{ color: '#334155' }}
//         >
//           Categories
//         </Button>

//         {showMega && (
//           <div
//             ref={megaRef}
//             role="menu"
//             style={{
//               position: 'absolute',
//               left: 0,
//               top: '100%',
//               width: 920,
//               padding: 18,
//               background: '#fff',
//               border: '1px solid #e5e7eb',
//               borderRadius: 14,
//               boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
//             }}
//             onMouseLeave={() => setShowMega(false)}
//           >
//             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10 }}>
//               {categories.slice(0, 16).map((cat) => (
//                 <button
//                   key={cat}
//                   onClick={() => { onCategory?.(cat); navigate(`/search?category=${encodeURIComponent(cat)}`); setShowMega(false); }}
//                   style={{
//                     textAlign: 'left',
//                     background: '#f8fafc',
//                     border: '1px solid #eef2f7',
//                     padding: '10px 12px',
//                     color: '#0f172a',
//                     cursor: 'pointer',
//                     borderRadius: 10,
//                     transition: 'transform .08s ease, background .2s ease',
//                   }}
//                   onMouseEnter={(e) => { e.currentTarget.style.background = '#f1f5f9'; }}
//                   onMouseLeave={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
//                 >
//                   {cat[0]?.toUpperCase()}{cat.slice(1)}
//                 </button>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Inline navigation */}
//       <div style={{ marginLeft: 6 }}>
//         {Nav}
//       </div>

//       {/* Spacer */}
//       <div style={{ flex: 1 }} />

//       {/* Search toggle + overlay input */}
//       <div>
//         <Button
//           type="default"
//           shape="round"
//           icon={<SearchOutlined />}
//           onClick={() => setShowSearch((s) => !s)}
//         >
//           Search
//         </Button>
//       </div>

//       {/* Cart */}
//       <Button
//         type="text"
//         aria-label="Open cart"
//         onClick={onOpenCart}
//         icon={
//           <Badge count={cartCount} size="small" overflowCount={99}>
//             <ShoppingCartOutlined style={{ fontSize: 20, color: '#111827' }} />
//           </Badge>
//         }
//       />

//       {/* User */}
//       {user ? (
//         <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
//           <Button type="text" icon={<UserOutlined style={{ fontSize: 20, color: '#111827' }} />}>
//             {user}
//           </Button>
//         </Dropdown>
//       ) : (
//         <Button type="primary" onClick={onShowAuth} icon={<LoginOutlined />}>
//           Login / Register
//         </Button>
//       )}

//       {/* Animated search bar */}
//       <div style={{
//         position: 'absolute',
//         left: '50%',
//         transform: `translateX(-50%) ${showSearch ? 'translateY(0)' : 'translateY(-12px)'}`,
//         top: showSearch ? 10 : -48,
//         opacity: showSearch ? 1 : 0,
//         transition: 'all .2s ease',
//         width: 560,
//         maxWidth: '75vw',
//         display: 'flex',
//         gap: 8,
//         background: '#fff',
//         border: '1px solid #e5e7eb',
//         borderRadius: 999,
//         padding: 6,
//         boxShadow: '0 12px 28px rgba(0,0,0,.08)'
//       }}>
//         <Input
//           ref={searchRef}
//           size="large"
//           placeholder="Search products…"
//           value={query}
//           onChange={e => setQuery(e.target.value)}
//           onPressEnter={submitSearch}
//           bordered={false}
//           style={{ paddingLeft: 4 }}
//           allowClear
//         />
//         <Button type="primary" shape="circle" icon={<ArrowRightOutlined />} onClick={submitSearch} />
//         <Button type="text" shape="circle" icon={<CloseOutlined />} onClick={() => setShowSearch(false)} />
//       </div>
//     </Header>
//   );
// }


import React, { useEffect, useRef, useState } from 'react';
import { Layout, Menu, Button, Badge, Input, Dropdown } from 'antd';
import { 
  ShoppingCartOutlined, 
  LoginOutlined, 
  SearchOutlined, 
  ArrowRightOutlined, 
  UserOutlined, 
  AppstoreOutlined, 
  CloseOutlined,
  HeartOutlined,
  DashboardOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header } = Layout;

export default function AppHeader({
  user,
  userRole,
  cartCount = 0,
  onOpenCart,
  onLogout,
  onSearch,
  onCategory,
  categories = [],
  onShowAuth,
  onGoOrders,
  onGoProfile,
  onGoWishlist,
  onGoAdmin
}) {
  const [query, setQuery] = useState('');
  const [showMega, setShowMega] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const megaRef = useRef(null);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [elevated, setElevated] = useState(false);
  useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 2);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!showMega) return;
    const onDown = (e) => {
      if (e.key === 'Escape') setShowMega(false);
    };
    const onClick = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) setShowMega(false);
    };
    document.addEventListener('keydown', onDown);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onDown);
      document.removeEventListener('mousedown', onClick);
    };
  }, [showMega]);

  useEffect(() => {
    if (showSearch) setTimeout(() => searchRef.current?.focus(), 150);
  }, [showSearch]);

  const submitSearch = () => {
    const q = query.trim();
    navigate(`/search${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    onSearch?.(q);
    setShowSearch(false);
  };

  const userMenu = {
    items: [
      { key: 'profile', label: 'My Profile', icon: <UserOutlined />, onClick: onGoProfile },
      { key: 'orders', label: 'My Orders', onClick: onGoOrders },
      { key: 'wishlist', label: 'My Wishlist', icon: <HeartOutlined />, onClick: onGoWishlist },
      ...(userRole === 'admin' ? [{ key: 'admin', label: 'Admin Dashboard', icon: <DashboardOutlined />, onClick: onGoAdmin }] : []),
      { type: 'divider' },
      { key: 'logout', label: 'Logout', onClick: onLogout }
    ]
  };

  const Nav = (
    <Menu
      mode="horizontal"
      selectedKeys={[pathname]}
      style={{ borderBottom: 'none', background: 'transparent', display: 'flex', gap: 6 }}
      onClick={({ key }) => navigate(key)}
      items={[
        { key: '/', label: 'Home' },
        { key: '/search', label: 'Shop' },
        { key: '/contact', label: 'Contact' },
      ]}
    />
  );

  return (
    <Header style={{
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      background: 'rgba(255,255,255,0.9)',
      backdropFilter: 'saturate(180%) blur(6px)',
      borderBottom: '1px solid #eef0f2',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: elevated ? '0 6px 24px rgba(0,0,0,0.06)' : 'none',
      transition: 'box-shadow .2s ease'
    }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginRight: 4 }}
        onClick={() => navigate('/')}
      >
        <img
          src="unnamed.png"
          alt="TechPulse"
          height={40}
          style={{ display: 'block', width: 'auto' }}
        />
      </div>

      <div style={{ position: 'relative' }}>
        <Button
          type="text"
          icon={<AppstoreOutlined />}
          onMouseEnter={() => setShowMega(true)}
          aria-expanded={showMega}
          aria-haspopup="menu"
          style={{ color: '#334155' }}
        >
          Categories
        </Button>

        {showMega && (
          <div
            ref={megaRef}
            role="menu"
            style={{
              position: 'absolute',
              left: 0,
              top: '100%',
              width: 920,
              padding: 18,
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: 14,
              boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
            }}
            onMouseLeave={() => setShowMega(false)}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10 }}>
              {categories.slice(0, 16).map((cat) => (
                <button
                  key={cat}
                  onClick={() => { onCategory?.(cat); navigate(`/search?category=${encodeURIComponent(cat)}`); setShowMega(false); }}
                  style={{
                    textAlign: 'left',
                    background: '#f8fafc',
                    border: '1px solid #eef2f7',
                    padding: '10px 12px',
                    color: '#0f172a',
                    cursor: 'pointer',
                    borderRadius: 10,
                    transition: 'transform .08s ease, background .2s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#f1f5f9'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
                >
                  {cat[0]?.toUpperCase()}{cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginLeft: 6 }}>
        {Nav}
      </div>

      <div style={{ flex: 1 }} />

      <div>
        <Button
          type="default"
          shape="round"
          icon={<SearchOutlined />}
          onClick={() => setShowSearch((s) => !s)}
        >
          Search
        </Button>
      </div>

      {user && (
        <Button
          type="text"
          icon={<HeartOutlined style={{ fontSize: 20, color: '#ff4d4f' }} />}
          onClick={onGoWishlist}
          aria-label="Wishlist"
        />
      )}

      <Button
        type="text"
        aria-label="Open cart"
        onClick={onOpenCart}
        icon={
          <Badge count={cartCount} size="small" overflowCount={99}>
            <ShoppingCartOutlined style={{ fontSize: 20, color: '#111827' }} />
          </Badge>
        }
      />

      {user ? (
        <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
          <Button type="text" icon={<UserOutlined style={{ fontSize: 20, color: '#111827' }} />}>
            {user}
          </Button>
        </Dropdown>
      ) : (
        <Button type="primary" onClick={onShowAuth} icon={<LoginOutlined />}>
          Login / Register
        </Button>
      )}

      <div style={{
        position: 'absolute',
        left: '50%',
        transform: `translateX(-50%) ${showSearch ? 'translateY(0)' : 'translateY(-12px)'}`,
        top: showSearch ? 10 : -48,
        opacity: showSearch ? 1 : 0,
        transition: 'all .2s ease',
        width: 560,
        maxWidth: '75vw',
        display: 'flex',
        gap: 8,
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 999,
        padding: 6,
        boxShadow: '0 12px 28px rgba(0,0,0,.08)'
      }}>
        <Input
          ref={searchRef}
          size="large"
          placeholder="Search products…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onPressEnter={submitSearch}
          bordered={false}
          style={{ paddingLeft: 4 }}
          allowClear
        />
        <Button type="primary" shape="circle" icon={<ArrowRightOutlined />} onClick={submitSearch} />
        <Button type="text" shape="circle" icon={<CloseOutlined />} onClick={() => setShowSearch(false)} />
      </div>
    </Header>
  );
}