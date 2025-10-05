// import React, { useMemo, useState, useEffect } from 'react';
// import { Row, Col, Card, Checkbox, Divider, Select, Typography, Input, Button } from 'antd';
// import { useLocation } from 'react-router-dom';

// const { Title, Text } = Typography;

// const CATEGORY_LABELS = {
//   smartphone: 'Smartphones',
//   laptop: 'Laptops',
//   tablet: 'Tablets',
//   tv: 'TVs',
//   streaming: 'Streaming',
//   headphones: 'Headphones',
//   earbuds: 'Earbuds',
//   smartwatch: 'Smartwatches',
//   speaker: 'Speakers',
//   vacuum: 'Robot Vacuums',
//   thermostat: 'Thermostats',
//   lighting: 'Lighting',
//   'air purifier': 'Air Purifiers',
//   security: 'Security',
//   console: 'Consoles',
//   gaming: 'Gaming',
//   headset: 'Headsets',
// };

// function useQuery() {
//   const { search } = useLocation();
//   return useMemo(() => new URLSearchParams(search), [search]);
// }

// export default function SearchPage({ products, onSelectProduct, onAddToCart }) {
//   const params = useQuery();
//   const [keyword, setKeyword] = useState(params.get('q') || '');
//   const [selectedCategories, setSelectedCategories] = useState(
//     params.get('category') ? [params.get('category')] : []
//   );
//   const [sort, setSort] = useState('priceAsc');

//   useEffect(() => {
//     setKeyword(params.get('q') || '');
//     setSelectedCategories(params.get('category') ? [params.get('category')] : []);
//   }, [params]);

//   const categories = useMemo(() => {
//     const set = new Set(products.map(p => (p.category || '').toLowerCase()));
//     return [...set].filter(Boolean);
//   }, [products]);

//   const filtered = useMemo(() => {
//     let list = [...products];
//     if (keyword) {
//       const q = keyword.toLowerCase();
//       list = list.filter(p =>
//         [p.name, p.brand, p.category].filter(Boolean).some(v => String(v).toLowerCase().includes(q))
//       );
//     }
//     if (selectedCategories.length) {
//       const cats = selectedCategories.map(c => c.toLowerCase());
//       list = list.filter(p => cats.includes((p.category || '').toLowerCase()));
//     }
//     if (sort === 'priceAsc') list.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
//     if (sort === 'priceDesc') list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
//     return list;
//   }, [products, keyword, selectedCategories, sort]);

//   return (
//     <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
//       <Title level={2} style={{ marginBottom: 16 }}>Search</Title>
//       <Row gutter={24}>
//         <Col xs={24} md={6}>
//           <Card style={{ borderRadius: 12 }}>
//             <Title level={4}>Filters</Title>
//             <Divider style={{ margin: '12px 0' }} />
//             <Text strong>Search</Text>
//             <Input
//               placeholder="Search..."
//               value={keyword}
//               onChange={e => setKeyword(e.target.value)}
//               style={{ margin: '8px 0 16px' }}
//               allowClear
//             />

//             <Text strong>Categories</Text>
//             <div style={{ margin: '8px 0 16px' }}>
//               <Checkbox.Group
//                 value={selectedCategories}
//                 onChange={setSelectedCategories}
//                 style={{ display: 'grid', gap: 8 }}
//               >
//                 {categories.map(c => (
//                   <Checkbox key={c} value={c}>
//                     {CATEGORY_LABELS[c] || c}
//                   </Checkbox>
//                 ))}
//               </Checkbox.Group>
//             </div>

//             <Text strong>Sort by</Text>
//             <Select
//               value={sort}
//               onChange={setSort}
//               style={{ width: '100%', marginTop: 8 }}
//               options={[
//                 { value: 'priceAsc', label: 'Price: Low to High' },
//                 { value: 'priceDesc', label: 'Price: High to Low' },
//               ]}
//             />

//             <Button onClick={() => { setKeyword(''); setSelectedCategories([]); setSort('priceAsc'); }} block style={{ marginTop: 12 }}>
//               Reset
//             </Button>
//           </Card>
//         </Col>

//         <Col xs={24} md={18}>
//           <Row gutter={[16, 16]}>
//             {filtered.map(p => (
//               <Col key={p._id} xs={24} sm={12} md={8}>
//                 <Card
//                   hoverable
//                   style={{ borderRadius: 12, overflow: 'hidden' }}
//                   cover={
//                     <img
//                       alt={p.name}
//                       src={p.imageUrl || 'https://via.placeholder.com/400x260?text=Product'}
//                       style={{ width: '100%', height: 200, objectFit: 'cover' }}
//                       onClick={() => onSelectProduct(p)}
//                     />
//                   }
//                   actions={[
//                     <Button type="link" onClick={() => onSelectProduct(p)} key="details">Details</Button>,
//                     <Button type="primary" onClick={() => onAddToCart(p)} key="add">Add to Cart</Button>,
//                   ]}
//                 >
//                   <Card.Meta title={p.name} description={`$${Number(p.price || 0).toFixed(2)}`} />
//                 </Card>
//               </Col>
//             ))}
//           </Row>
//         </Col>
//       </Row>
//     </div>
//   );
// }


import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Checkbox, Select, Typography, Input, Button, Pagination, Spin, Slider, message, Space } from 'antd';
import { HeartOutlined, HeartFilled } from '@ant-design/icons';

const { Title, Text } = Typography;

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function SearchPage({ onSelectProduct, onAddToCart, user }) {
  const params = useQuery();
  const navigate = useNavigate();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, pages: 1 });
  const [wishlist, setWishlist] = useState([]);
  const [userId, setUserId] = useState(null);
  
  // Filters
  const [keyword, setKeyword] = useState(params.get('q') || '');
  const [selectedCategories, setSelectedCategories] = useState(
    params.get('category') ? [params.get('category')] : []
  );
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);
  
  const [allCategories, setAllCategories] = useState([]);

  // Load wishlist
  useEffect(() => {
    if (user) {
      fetch('http://localhost:5000/auth/me', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          if (data.ok && data.user) {
            setUserId(data.user.id);
            setWishlist(data.user.wishlist || []);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  // Load categories
  useEffect(() => {
    fetch('http://localhost:5000/products?limit=1000')
      .then(res => res.json())
      .then(data => {
        const cats = [...new Set((data.products || []).map(p => p.category).filter(Boolean))];
        setAllCategories(cats);
      })
      .catch(() => {});
  }, []);

  // Load products with filters
  useEffect(() => {
    loadProducts();
  }, [pagination.page, selectedCategories, priceRange, sort, inStockOnly]);

  // Update keyword from URL
  useEffect(() => {
    setKeyword(params.get('q') || '');
    setSelectedCategories(params.get('category') ? [params.get('category')] : []);
  }, [params]);

  const loadProducts = async () => {
    setLoading(true);
    
    const queryParams = new URLSearchParams({
      page: pagination.page,
      limit: pagination.limit,
      ...(keyword && { search: keyword }),
      ...(selectedCategories.length > 0 && { category: selectedCategories.join(',') }),
      ...(priceRange[0] > 0 && { minPrice: priceRange[0] }),
      ...(priceRange[1] < 5000 && { maxPrice: priceRange[1] }),
      ...(inStockOnly && { inStock: 'true' })
    });

    try {
      const res = await fetch(`http://localhost:5000/products?${queryParams}`);
      const data = await res.json();
      
      let productsList = data.products || [];
      
      // Sort on client side
      if (sort === 'priceAsc') productsList.sort((a, b) => a.price - b.price);
      if (sort === 'priceDesc') productsList.sort((a, b) => b.price - a.price);
      if (sort === 'nameAsc') productsList.sort((a, b) => a.name.localeCompare(b.name));
      if (sort === 'rating') productsList.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
      
      setProducts(productsList);
      setPagination(prev => ({ ...prev, ...data.pagination }));
      setLoading(false);
    } catch (error) {
      message.error('Failed to load products');
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    loadProducts();
  };

  const handleReset = () => {
    setKeyword('');
    setSelectedCategories([]);
    setPriceRange([0, 5000]);
    setSort('newest');
    setInStockOnly(false);
    setPagination(prev => ({ ...prev, page: 1 }));
    navigate('/search');
  };

  const toggleWishlist = async (productId) => {
    if (!user || !userId) {
      message.warning('Please log in to add to wishlist');
      return;
    }

    const isInWishlist = wishlist.includes(productId);
    
    try {
      if (isInWishlist) {
        await fetch(`http://localhost:5000/users/${userId}/wishlist/${productId}`, {
          method: 'DELETE',
          credentials: 'include'
        });
        setWishlist(wishlist.filter(id => id !== productId));
        message.success('Removed from wishlist');
      } else {
        await fetch(`http://localhost:5000/users/${userId}/wishlist/${productId}`, {
          method: 'POST',
          credentials: 'include'
        });
        setWishlist([...wishlist, productId]);
        message.success('Added to wishlist');
      }
    } catch (error) {
      message.error('Failed to update wishlist');
    }
  };

  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
      <Title level={2} style={{ marginBottom: 16 }}>Search Products</Title>
      
      <Row gutter={24}>
        {/* Filters Sidebar */}
        <Col xs={24} md={6}>
          <Card style={{ borderRadius: 12, position: 'sticky', top: 80 }}>
            <Title level={4}>Filters</Title>

            <Text strong>Search</Text>
            <Space.Compact style={{ width: '100%', marginTop: 8, marginBottom: 16 }}>
              <Input
                placeholder="Search..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                onPressEnter={handleSearch}
              />
              <Button type="primary" onClick={handleSearch}>Go</Button>
            </Space.Compact>

            <Text strong>Price Range</Text>
            <Slider
              range
              min={0}
              max={5000}
              step={50}
              value={priceRange}
              onChange={setPriceRange}
              onAfterChange={loadProducts}
              style={{ margin: '16px 0' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <Text>${priceRange[0]}</Text>
              <Text>${priceRange[1]}</Text>
            </div>

            <Text strong>Categories</Text>
            <div style={{ margin: '8px 0 16px', maxHeight: 200, overflowY: 'auto' }}>
              <Checkbox.Group
                value={selectedCategories}
                onChange={setSelectedCategories}
                style={{ display: 'grid', gap: 8 }}
              >
                {allCategories.map(c => (
                  <Checkbox key={c} value={c}>
                    {c}
                  </Checkbox>
                ))}
              </Checkbox.Group>
            </div>

            <Checkbox
              checked={inStockOnly}
              onChange={e => setInStockOnly(e.target.checked)}
              style={{ marginBottom: 16 }}
            >
              In Stock Only
            </Checkbox>

            <Text strong>Sort by</Text>
            <Select
              value={sort}
              onChange={setSort}
              style={{ width: '100%', marginTop: 8, marginBottom: 16 }}
              options={[
                { value: 'newest', label: 'Newest' },
                { value: 'priceAsc', label: 'Price: Low to High' },
                { value: 'priceDesc', label: 'Price: High to Low' },
                { value: 'nameAsc', label: 'Name: A-Z' },
                { value: 'rating', label: 'Highest Rated' }
              ]}
            />

            <Button onClick={handleReset} block>
              Reset Filters
            </Button>
          </Card>
        </Col>

        {/* Products Grid */}
        <Col xs={24} md={18}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : products.length === 0 ? (
            <Card>
              <Text>No products found matching your criteria.</Text>
            </Card>
          ) : (
            <>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">
                  Showing {products.length} of {pagination.total} products
                </Text>
              </div>

              <Row gutter={[16, 16]}>
                {products.map(p => (
                  <Col key={p._id} xs={24} sm={12} lg={8}>
                    <Card
                      hoverable
                      style={{ borderRadius: 12, overflow: 'hidden', position: 'relative' }}
                      cover={
                        <div style={{ position: 'relative' }}>
                          <img
                            alt={p.name}
                            src={p.imageUrl || 'https://via.placeholder.com/400x260?text=Product'}
                            style={{ width: '100%', height: 200, objectFit: 'cover', cursor: 'pointer' }}
                            onClick={() => onSelectProduct(p)}
                          />
                          {user && (
                            <Button
                              icon={wishlist.includes(p._id) ? <HeartFilled /> : <HeartOutlined />}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWishlist(p._id);
                              }}
                              style={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                borderRadius: '50%',
                                color: wishlist.includes(p._id) ? '#ff4d4f' : '#8c8c8c'
                              }}
                              type="text"
                            />
                          )}
                        </div>
                      }
                      actions={[
                        <Button type="link" onClick={() => onSelectProduct(p)} key="details">
                          Details
                        </Button>,
                        <Button
                          type="primary"
                          onClick={() => onAddToCart(p)}
                          disabled={p.stock === 0}
                          key="add"
                        >
                          {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </Button>
                      ]}
                    >
                      <Card.Meta
                        title={p.name}
                        description={
                          <div>
                            <div style={{ fontSize: 16, fontWeight: 600, color: '#1890ff' }}>
                              ${Number(p.price || 0).toFixed(2)}
                            </div>
                            {p.averageRating > 0 && (
                              <div style={{ marginTop: 4 }}>
                                ⭐ {p.averageRating.toFixed(1)} ({p.reviewCount} reviews)
                              </div>
                            )}
                            {p.stock < 10 && p.stock > 0 && (
                              <div style={{ marginTop: 4, color: '#faad14' }}>
                                Only {p.stock} left!
                              </div>
                            )}
                          </div>
                        }
                      />
                    </Card>
                  </Col>
                ))}
              </Row>

              {pagination.pages > 1 && (
                <div style={{ textAlign: 'center', marginTop: 32 }}>
                  <Pagination
                    current={pagination.page}
                    total={pagination.total}
                    pageSize={pagination.limit}
                    onChange={(page) => setPagination(prev => ({ ...prev, page }))}
                    showSizeChanger={false}
                  />
                </div>
              )}
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}