import React from 'react';
import { Typography, Row, Col, Card, Form, Input, Button, Collapse } from 'antd';

const { Title, Paragraph } = Typography;

export default function ContactPage() {
  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px', display: 'grid', gap: 24 }}>
      <div style={{ textAlign: 'center' }}>
        <Title>Contact Us</Title>
        <Paragraph>Stay in touch with us! Contact us for any inquiries or questions.</Paragraph>
      </div>

      <Card style={{ borderRadius: 12 }}>
        <Title level={3} style={{ marginBottom: 16 }}>Store Locator</Title>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Card size="small" style={{ borderRadius: 8, height: '100%' }}>
              <Paragraph strong>Visit Our Showroom</Paragraph>
              <Paragraph>No. 1, Thimbirigasyaya Road, Colombo 05</Paragraph>
              <Paragraph>Open: Mon-Sat 9:00 AM - 7:00 PM</Paragraph>
              <Paragraph>Call: +94 117 555 888</Paragraph>
            </Card>
          </Col>
          <Col xs={24} md={16}>
            <div style={{ borderRadius: 8, overflow: 'hidden', height: 300, background: '#e5e7eb' }}>
              <iframe
                title="map"
                width="100%"
                height="300"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src="https://maps.google.com/maps?q=Colombo%2005&t=&z=13&ie=UTF8&iwloc=&output=embed"
              />
            </div>
          </Col>
        </Row>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Title level={3}>Send us your message</Title>
        <Form layout="vertical" style={{ maxWidth: 700 }}>
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Enter your name' }]}>
                <Input size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Enter your email' }]}>
                <Input size="large" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="Phone number" name="phone">
            <Input size="large" />
          </Form.Item>
          <Form.Item label="Order number (if applicable)" name="order">
            <Input size="large" />
          </Form.Item>
          <Form.Item label="Comment" name="comment" rules={[{ required: true, message: 'Enter your message' }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Button type="primary" size="large">Send Message</Button>
        </Form>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Title level={3}>Frequently Asked Questions</Title>
        <Collapse accordion items={[
          { key: '1', label: 'How to order?', children: <Paragraph>Browse products, add to cart, and proceed to checkout.</Paragraph> },
          { key: '2', label: 'Delivery time and charges?', children: <Paragraph>Delivery typically takes 2-5 days. Charges vary by location.</Paragraph> },
          { key: '3', label: 'Is the website secure?', children: <Paragraph>Yes. We use HTTPS and best practices.</Paragraph> },
          { key: '4', label: 'Return and refund policy?', children: <Paragraph>Returns accepted within 14 days for eligible products.</Paragraph> },
          { key: '5', label: 'Warranty period?', children: <Paragraph>Most products include 1-2 year warranty.</Paragraph> },
        ]} />
      </Card>
    </div>
  );
}
