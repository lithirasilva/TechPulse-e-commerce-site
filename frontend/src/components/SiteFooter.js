import React from 'react';
import { Row, Col, Typography, Input, Button } from 'antd';

const { Title, Paragraph, Text } = Typography;

export default function SiteFooter() {
  return (
    <div style={{ background: '#0f172a', color: '#e5e7eb' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '32px 16px' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <div style={{ fontSize: 24, fontWeight: 700 }}>BasicStore</div>
            <Paragraph style={{ color: '#cbd5e1', marginTop: 12 }}>
              No. 1, Thimbirigasyaya Road, Colombo 05
              <br />No. 331, Galle Road, Colombo 03
              <br />+94 117 555 888
              <br />support@techpulse.lk
            </Paragraph>
          </Col>
          <Col xs={12} md={4}>
            <Title level={5} style={{ color: '#fff' }}>Shop</Title>
            <div style={{ display: 'grid', gap: 8 }}>
              <Text style={{ color: '#cbd5e1' }}>Home</Text>
              <Text style={{ color: '#cbd5e1' }}>F.A.Q</Text>
              <Text style={{ color: '#cbd5e1' }}>About us</Text>
              <Text style={{ color: '#cbd5e1' }}>Corporate Sales</Text>
              <Text style={{ color: '#cbd5e1' }}>Careers</Text>
            </div>
          </Col>
          <Col xs={12} md={4}>
            <Title level={5} style={{ color: '#fff' }}>Support</Title>
            <div style={{ display: 'grid', gap: 8 }}>
              <Text style={{ color: '#cbd5e1' }}>Contact Us</Text>
              <Text style={{ color: '#cbd5e1' }}>After Sales Service</Text>
              <Text style={{ color: '#cbd5e1' }}>Privacy Policy</Text>
              <Text style={{ color: '#cbd5e1' }}>Return Policy</Text>
              <Text style={{ color: '#cbd5e1' }}>Claim Warranty</Text>
            </div>
          </Col>
          <Col xs={24} md={8}>
            <Title level={5} style={{ color: '#fff' }}>Subscribe to our newsletter</Title>
            <Paragraph style={{ color: '#cbd5e1' }}>
              Stay in the loop! Join our newsletter for exclusive updates and offers.
            </Paragraph>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input size="large" placeholder="Email" style={{ background: '#0b1220', color: '#e5e7eb' }} />
              <Button type="primary" size="large">→</Button>
            </div>
          </Col>
        </Row>
        <div style={{ borderTop: '1px solid #1f2937', marginTop: 24, paddingTop: 16, color: '#94a3b8' }}>
          © {new Date().getFullYear()} BasicStore, All rights reserved.
        </div>
      </div>
    </div>
  );
}
