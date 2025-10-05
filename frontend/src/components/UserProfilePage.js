import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Row, Col, Typography, Divider, Space } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function UserProfilePage({ user }) {
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    if (user) {
      fetch('http://localhost:5000/auth/me', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          if (data.ok && data.user) {
            setUserDetails(data.user);
            form.setFieldsValue({
              username: data.user.username,
              email: data.user.email || ''
            });
          }
        })
        .catch(() => message.error('Failed to load profile'));
    }
  }, [user, form]);

  const handleProfileUpdate = async (values) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/users/${userDetails.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: values.email })
      });

      if (!res.ok) throw new Error('Failed to update profile');

      message.success('Profile updated successfully');
      const updatedUser = await res.json();
      setUserDetails(updatedUser);
    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/users/${userDetails.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: values.newPassword })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update password');
      }

      message.success('Password updated successfully');
      passwordForm.resetFields();
    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
        <Title level={2}>Profile</Title>
        <Card>Please log in to view your profile.</Card>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
      <Title level={2}>My Profile</Title>

      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Card title="Profile Information" style={{ borderRadius: 12, marginBottom: 24 }}>
            <Form form={form} layout="vertical" onFinish={handleProfileUpdate}>
              <Form.Item label="Username" name="username">
                <Input prefix={<UserOutlined />} disabled size="large" />
              </Form.Item>

              <Form.Item 
                label="Email" 
                name="email"
                rules={[{ type: 'email', message: 'Please enter a valid email' }]}
              >
                <Input prefix={<MailOutlined />} size="large" placeholder="Enter your email" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} size="large" block>
                  Update Profile
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="Change Password" style={{ borderRadius: 12, marginBottom: 24 }}>
            <Form form={passwordForm} layout="vertical" onFinish={handlePasswordChange}>
              <Form.Item 
                label="New Password" 
                name="newPassword"
                rules={[
                  { required: true, message: 'Please enter new password' },
                  { min: 8, message: 'Password must be at least 8 characters' }
                ]}
              >
                <Input.Password prefix={<LockOutlined />} size="large" placeholder="Enter new password" />
              </Form.Item>

              <Form.Item 
                label="Confirm Password" 
                name="confirmPassword"
                rules={[{ required: true, message: 'Please confirm your password' }]}
              >
                <Input.Password prefix={<LockOutlined />} size="large" placeholder="Confirm new password" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} size="large" block>
                  Change Password
                </Button>
              </Form.Item>
            </Form>

            <Divider />

            <Space direction="vertical" style={{ width: '100%' }}>
              <Text type="secondary">Password Requirements:</Text>
              <ul style={{ paddingLeft: 20, margin: 0, color: '#8c8c8c' }}>
                <li>At least 8 characters long</li>
                <li>Contains uppercase letter</li>
                <li>Contains lowercase letter</li>
                <li>Contains a number</li>
              </ul>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}