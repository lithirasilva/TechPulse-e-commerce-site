import React, { useState } from 'react';
import { Row, Col, Card, Tabs, Form, Input, Typography, Button, message } from 'antd';
import { login, register } from './client';

const { Title, Paragraph, Text } = Typography;

export default function AuthPage({ onAuth }) {
  const [authMode, setAuthMode] = useState('login');

  const onLogin = async (values) => {
    try {
      await login(values);
      onAuth(values.username);
      message.success('Login successful');
    } catch (e) {
      message.error(e.message);
    }
  };

  const onRegister = async (values) => {
    try {
      await register(values);
      message.success('Registration successful, please log in');
      setAuthMode('login');
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '24px auto', minHeight: '70vh' }}>
      <Row gutter={24} align="middle" style={{ minHeight: '70vh' }}>
        <Col xs={24} md={12}>
          <div
            style={{
              background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #22d3ee 100%)',
              borderRadius: 16,
              padding: '48px 32px',
              color: '#fff',
              boxShadow: '0 12px 30px rgba(0,0,0,0.15)',
              minHeight: 420,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            <Title level={2} style={{ color: '#fff', marginBottom: 12 }}>Welcome to TechPulse</Title>
            <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>
              Discover premium electronics with fast delivery and great prices. Join now to track orders and save favorites.
            </Paragraph>
            <ul style={{ marginTop: 16, paddingLeft: 18, lineHeight: 1.9 }}>
              <li>Exclusive member offers</li>
              <li>Quick checkout and easy returns</li>
              <li>Secure account and order history</li>
            </ul>
          </div>
        </Col>
        <Col xs={24} md={12}>
          <Card style={{ borderRadius: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }} bodyStyle={{ padding: 28 }}>
            <Tabs
              activeKey={authMode}
              onChange={setAuthMode}
              items={[
                {
                  key: 'login',
                  label: 'Login',
                  children: (
                    <Form layout="vertical" onFinish={onLogin}>
                      <Form.Item label="Username" name="username" rules={[{ required: true, message: 'Please enter your username' }]}>
                        <Input size="large" placeholder="Enter username" />
                      </Form.Item>
                      <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter your password' }]}>
                        <Input.Password size="large" placeholder="Enter password" />
                      </Form.Item>
                      <Button type="primary" htmlType="submit" block size="large">Sign In</Button>
                      <div style={{ marginTop: 12, textAlign: 'center' }}>
                        <Text>New here? </Text>
                        <Button type="link" onClick={() => setAuthMode('register')} style={{ padding: 0 }}>Create an account</Button>
                      </div>
                    </Form>
                  )
                },
                {
                  key: 'register',
                  label: 'Register',
                  children: (
                    <Form layout="vertical" onFinish={onRegister}>
                      <Form.Item label="Username" name="username" rules={[{ required: true, message: 'Please choose a username' }]}>
                        <Input size="large" placeholder="Choose a username" />
                      </Form.Item>
                      <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please set a password' }]}>
                        <Input.Password size="large" placeholder="Set a password" />
                      </Form.Item>
                      <Button type="primary" htmlType="submit" block size="large">Create Account</Button>
                      <div style={{ marginTop: 12, textAlign: 'center' }}>
                        <Text>Already have an account? </Text>
                        <Button type="link" onClick={() => setAuthMode('login')} style={{ padding: 0 }}>Sign in</Button>
                      </div>
                    </Form>
                  )
                }
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
