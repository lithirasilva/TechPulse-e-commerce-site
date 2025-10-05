import React from 'react';
import { Row, Col, Card, Button } from 'antd';

function ProductGrid({ products, onSelectProduct, onAddToCart }) {
  return (
    <Row gutter={[24, 24]}>
      {products.map(product => (
        <Col xs={24} sm={12} md={8} lg={6} key={product._id}>
          <Card
            hoverable
            cover={
              <img
                alt={product.name}
                src={product.imageUrl || 'https://via.placeholder.com/240x160'}
                style={{ height: 160, objectFit: 'cover' }}
              />
            }
            actions={[
              <Button type="primary" onClick={() => onSelectProduct(product)}>
                View Details
              </Button>,
              <Button onClick={() => onAddToCart(product)}>
                Add to Cart
              </Button>
            ]}
          >
            <Card.Meta
              title={product.name}
              description={`$${product.price.toFixed(2)}`}
            />
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export default ProductGrid;
