import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Steps, Descriptions, List, Tag, Button, message, Typography, Spin } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function OrderDetailsPage({ user }) {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId && user) {
      loadOrderDetails();
    }
  }, [orderId, user]);

  const loadOrderDetails = async () => {
    try {
      const res = await fetch(`http://localhost:5000/orders/${orderId}`, { credentials: 'include' });
      
      if (!res.ok) throw new Error('Failed to load order');
      
      const data = await res.json();
      setOrder(data);
      setLoading(false);
    } catch (error) {
      message.error('Failed to load order details');
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    return steps.indexOf(status);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      processing: 'blue',
      shipped: 'cyan',
      delivered: 'green',
      cancelled: 'red'
    };
    return colors[status] || 'default';
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
        <Title level={2}>Order Details</Title>
        <Card>Please log in to view order details.</Card>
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

  if (!order) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
        <Title level={2}>Order Not Found</Title>
        <Card>The order you're looking for doesn't exist or you don't have access to it.</Card>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
      <Title level={2}>Order Details</Title>

      {/* Order Status Timeline */}
      <Card style={{ borderRadius: 12, marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ fontSize: 16 }}>Order Status: </Text>
          <Tag color={getStatusColor(order.status)} style={{ fontSize: 14 }}>
            {order.status?.toUpperCase()}
          </Tag>
        </div>

        {order.status !== 'cancelled' ? (
          <Steps
            current={getStatusStep(order.status)}
            items={[
              {
                title: 'Pending',
                description: 'Order received',
                icon: order.status === 'pending' ? <ClockCircleOutlined /> : <CheckCircleOutlined />
              },
              {
                title: 'Processing',
                description: 'Preparing order',
                icon: getStatusStep(order.status) >= 1 ? <CheckCircleOutlined /> : <ClockCircleOutlined />
              },
              {
                title: 'Shipped',
                description: 'On the way',
                icon: getStatusStep(order.status) >= 2 ? <CheckCircleOutlined /> : <ClockCircleOutlined />
              },
              {
                title: 'Delivered',
                description: 'Order delivered',
                icon: order.status === 'delivered' ? <CheckCircleOutlined /> : <ClockCircleOutlined />
              }
            ]}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <CloseCircleOutlined style={{ fontSize: 48, color: '#ff4d4f' }} />
            <div style={{ marginTop: 16, fontSize: 16 }}>This order has been cancelled</div>
          </div>
        )}
      </Card>

      {/* Order Information */}
      <Card title="Order Information" style={{ borderRadius: 12, marginBottom: 24 }}>
        <Descriptions column={2} bordered>
          <Descriptions.Item label="Order ID">{order._id}</Descriptions.Item>
          <Descriptions.Item label="Order Date">
            {new Date(order.createdAt).toLocaleString()}
          </Descriptions.Item>
          <Descriptions.Item label="Customer">{order.user}</Descriptions.Item>
          <Descriptions.Item label="Total Amount">
            <Text strong style={{ fontSize: 16, color: '#1890ff' }}>
              ${order.total.toFixed(2)}
            </Text>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Shipping Information */}
      {order.shipping && (
        <Card title="Shipping Information" style={{ borderRadius: 12, marginBottom: 24 }}>
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Name">{order.shipping.name}</Descriptions.Item>
            <Descriptions.Item label="Email">{order.shipping.email}</Descriptions.Item>
            <Descriptions.Item label="Address">{order.shipping.address}</Descriptions.Item>
            <Descriptions.Item label="City">{order.shipping.city}</Descriptions.Item>
            <Descriptions.Item label="Postal Code">{order.shipping.zip}</Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {/* Order Items */}
      <Card title="Order Items" style={{ borderRadius: 12 }}>
        <List
          itemLayout="horizontal"
          dataSource={order.products || []}
          renderItem={(item) => {
            const product = item.productId || {};
            const price = Number(product.price || 0);
            const quantity = item.quantity || 1;
            
            return (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <img
                      src={product.imageUrl || 'https://via.placeholder.com/80'}
                      alt={product.name}
                      style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }}
                    />
                  }
                  title={<Text strong>{product.name || 'Product'}</Text>}
                  description={
                    <div>
                      <div>{product.brand}</div>
                      <div style={{ marginTop: 4 }}>
                        <Text>Quantity: {quantity}</Text>
                        <Text style={{ marginLeft: 16 }}>Unit Price: ${price.toFixed(2)}</Text>
                      </div>
                    </div>
                  }
                />
                <div style={{ textAlign: 'right' }}>
                  <Text strong style={{ fontSize: 16 }}>
                    ${(price * quantity).toFixed(2)}
                  </Text>
                </div>
              </List.Item>
            );
          }}
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0' }}>
              <Text strong style={{ fontSize: 18 }}>Total:</Text>
              <Text strong style={{ fontSize: 20, color: '#1890ff' }}>
                ${order.total.toFixed(2)}
              </Text>
            </div>
          }
        />
      </Card>
    </div>
  );
}