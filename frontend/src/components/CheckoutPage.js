import React, { useMemo, useState } from 'react';
import { Card, Row, Col, Typography, List, InputNumber, Button, Form, Input, Divider, Result } from 'antd';

const { Title, Paragraph } = Typography;

export default function CheckoutPage({ user, cart, onRemove, onPlaceOrder }) {
  const [submitted, setSubmitted] = useState(null);

  const total = useMemo(() => cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]);

  const onFinish = async (values) => {
    const res = await onPlaceOrder(values);
    if (res?.ok) setSubmitted(res.order || {});
  };

  if (!cart.length && !submitted) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
        <Title level={3}>Checkout</Title>
        <Paragraph>Your cart is empty.</Paragraph>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={{ maxWidth: 800, margin: '24px auto', padding: '0 16px' }}>
        <Result
          status="success"
          title="Order Completed"
          subTitle={`Thank you${user ? `, ${user}` : ''}! Your order has been placed successfully.`}
          extra={<Button type="primary" href="/">Back to Home</Button>}
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
      <Title level={2}>Checkout</Title>
      <Row gutter={24}>
        <Col xs={24} md={14}>
          <Card style={{ borderRadius: 12 }}>
            <Title level={4}>Shipping & Payment</Title>
            <Form layout="vertical" onFinish={onFinish}>
              <Form.Item label="Full Name" name="name" rules={[{ required: true }]}><Input size="large" /></Form.Item>
              <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}><Input size="large" /></Form.Item>
              <Form.Item label="Address" name="address" rules={[{ required: true }]}><Input size="large" /></Form.Item>
              <Row gutter={12}>
                <Col span={12}><Form.Item label="City" name="city" rules={[{ required: true }]}><Input size="large" /></Form.Item></Col>
                <Col span={12}><Form.Item label="Postal Code" name="zip" rules={[{ required: true }]}><Input size="large" /></Form.Item></Col>
              </Row>
              <Divider />
              <Title level={5}>Payment Details</Title>
              <Form.Item label="Card Number" name="card" rules={[{ required: true }]}><Input size="large" placeholder="4242 4242 4242 4242" /></Form.Item>
              <Row gutter={12}>
                <Col span={12}><Form.Item label="Expiry" name="expiry" rules={[{ required: true }]}><Input size="large" placeholder="MM/YY" /></Form.Item></Col>
                <Col span={12}><Form.Item label="CVC" name="cvc" rules={[{ required: true }]}><Input size="large" placeholder="123" /></Form.Item></Col>
              </Row>
              <Button type="primary" htmlType="submit" size="large" block>Place Order (${total.toFixed(2)})</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} md={10}>
          <Card style={{ borderRadius: 12 }}>
            <Title level={4}>Order Summary</Title>
            <List
              dataSource={cart}
              renderItem={(item) => (
                <List.Item
                  actions={[<Button type="link" danger onClick={() => onRemove(item._id)}>Remove</Button>]}
                >
                  <List.Item.Meta
                    avatar={<img src={item.imageUrl || 'https://via.placeholder.com/60'} alt={item.name} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8 }} />}
                    title={item.name}
                    description={`$${item.price.toFixed(2)} x ${item.quantity}`}
                  />
                  <div>${(item.price * item.quantity).toFixed(2)}</div>
                </List.Item>
              )}
            />
            <Divider />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
