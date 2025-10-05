import React, { useMemo } from 'react';
import { Typography, Row, Col, Card, Button } from 'antd';
import HeroCarousel from './HeroCarousel';
import BrandGrid from './BrandGrid';

const { Title } = Typography;

export default function ShopPage({ user, products, onSelectProduct, onAddToCart }) {
  const images = [
    'https://www.simplytek.lk/cdn/shop/files/Rs._15_999_2800_x_1000_px.png?v=1757933520&width=2800',
    'https://www.simplytek.lk/cdn/shop/files/apple_banner_wide_2800_x_1000_px.png?v=1696411553&width=2800 ',
    'https://www.simplytek.lk/cdn/shop/files/wanbo_banner_wide_50_off_bags_wide.png?v=1754540395&width=2800',
    'https://images.samsung.com/is/image/samsung/assets/au/samsungstore/watch8_dotcom_pc_1440x640.jpg?imwidth=1366',
    'https://9to5mac.com/wp-content/uploads/sites/6/2025/07/iphone-17-pro-concept-liquid-glass.jpg?quality=82&strip=all&w=1600',
  ];

  // Example best selling selection (top by stock/price) — unchanged
  const bestSelling = useMemo(() => {
    const clone = [...(products || [])];
    clone.sort((a, b) => (b.stock ?? 0) - (a.stock ?? 0) || (b.price ?? 0) - (a.price ?? 0));
    return clone.slice(0, 8);
  }, [products]);

  return (
    <div
      style={{
        maxWidth: 1180,
        margin: '24px auto',
        padding: '0 16px',
        display: 'grid',
        gap: 24
      }}
    >
      {/* Hero */}
      <div style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 6px 18px rgba(0,0,0,0.06)', background: '#fff' }}>
        <HeroCarousel images={images} />
      </div>

      {/* Best Selling */}
      <section>
        <Title level={2} style={{ marginBottom: 16 }}>Best Selling Products</Title>
        <Row gutter={[16, 16]}>
          {bestSelling.map((p) => (
            <Col key={p._id} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                style={{ borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                cover={
                  <img
                    alt={p.name}
                    src={p.imageUrl || 'https://via.placeholder.com/400x260?text=Product'}
                    style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }}
                    onClick={() => onSelectProduct(p)}
                  />
                }
                actions={[
                  <Button type="link" onClick={() => onSelectProduct(p)} key="details">Details</Button>,
                  <Button type="primary" onClick={() => onAddToCart(p)} key="add">Add to Cart</Button>,
                ]}
              >
                <Card.Meta
                  title={<div style={{ lineHeight: 1.3 }}>{p.name}</div>}
                  description={`$${Number(p.price || 0).toFixed(2)}`}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* Popular Brands — now data-driven from products */}
      <section>
        <BrandGrid products={products} minCount={1} maxItems={12} />
      </section>
    </div>
  );
}
