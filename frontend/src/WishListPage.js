import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Empty, message, Typography, Spin } from 'antd';
import { HeartFilled, ShoppingCartOutlined, DeleteOutlined } from '@ant-design/icons';

const { Title } = Typography;

export default function WishlistPage({ user, onAddToCart }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    if (user) {
      loadWishlist();
    }
  }, [user]);

  const loadWishlist = async () => {
    try {
      const res = await fetch('http://localhost:5000/auth/me', { credentials: 'include' });
      const data = await res.json();
      
      if (data.ok && data.user) {
        setUserId(data.user.id);
        
        if (data.user.wishlist && data.user.wishlist.length > 0) {
          const productPromises = data.user.wishlist.map(id =>
            fetch(`http://localhost:5000/products/${id}`, { credentials: 'include' })
              .then(res => res.ok ? res.json() : null)
              .catch(() => null)
          );
          
          const products = await Promise.all(productPromises);
          setWishlist(products.filter(p => p && p._id));
        } else {
          setWishlist([]);
        }
      }
      setLoading(false);
    } catch (error) {
      message.error('Failed to load wishlist');
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!userId) return;
    
    try {
      await fetch(`http://localhost:5000/users/${userId}/wishlist/${productId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      message.success('Removed from wishlist');
      setWishlist(wishlist.filter(p => p._id !== productId));
    } catch (error) {
      message.error('Failed to remove from wishlist');
    }
  };

  const handleAddToCart = (product) => {
    onAddToCart(product);
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
        <Title level={2}>My Wishlist</Title>
        <Card>Please log in to view your wishlist.</Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px', textAlign: 'center', paddingTop: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
      <Title level={2} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <HeartFilled style={{ color: '#ff4d4f' }} />
        My Wishlist ({wishlist.length})
      </Title>

      {wishlist.length === 0 ? (
        <Card>
          <Empty description="Your wishlist is empty. Start adding products you love!" />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {wishlist.map(product => (
            <Col key={product._id} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                style={{ borderRadius: 12, overflow: 'hidden' }}
                cover={
                  <img
                    alt={product.name}
                    src={product.imageUrl || 'https://via.placeholder.com/400x260?text=Product'}
                    style={{ width: '100%', height: 200, objectFit: 'cover' }}
                  />
                }
                actions={[
                  <Button 
                    type="primary" 
                    icon={<ShoppingCartOutlined />}
                    onClick={() => handleAddToCart(product)}
                    key="cart"
                  >
                    Add to Cart
                  </Button>,
                  <Button 
                    danger 
                    icon={<DeleteOutlined />}
                    onClick={() => removeFromWishlist(product._id)}
                    key="remove"
                  >
                    Remove
                  </Button>
                ]}
              >
                <Card.Meta
                  title={product.name}
                  description={
                    <>
                      <div style={{ fontSize: 16, fontWeight: 600, color: '#1890ff', marginTop: 8 }}>
                        ${Number(product.price || 0).toFixed(2)}
                      </div>
                      <div style={{ marginTop: 4, color: '#8c8c8c' }}>
                        {product.brand}
                      </div>
                    </>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}