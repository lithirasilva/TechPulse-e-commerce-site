// import React, { useState } from 'react';
// import { Modal, Tabs, Form, Input, Button, message } from 'antd';

// // Update these imports to reflect your actual client API calls that now support credentials
// import { login, register } from './client';

// export default function AuthModal({ open, onClose, onAuthed }) {
//   const [tab, setTab] = useState('login');
//   const [loading, setLoading] = useState(false);

//   // Updated login call with credentials included
//   const onLogin = async (values) => {
//     setLoading(true);
//     try {
//       // Call backend login with credentials to send cookie
//       const res = await fetch('http://localhost:5000/auth/login', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(values),
//         credentials: 'include',
//       });
//       if (!res.ok) throw new Error('Login failed');
//       const data = await res.json();
//       message.success('Login successful');
//       onAuthed(data.user.username);
//     } catch (e) {
//       message.error(e.message || 'Login failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Updated register call with credentials included
//   const onRegister = async (values) => {
//     setLoading(true);
//     try {
//       // Call backend register with credentials to send cookie
//       const res = await fetch('http://localhost:5000/auth/register', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(values),
//         credentials: 'include',
//       });
//       if (!res.ok) {
//         const data = await res.json();
//         throw new Error(data.error || 'Registration failed');
//       }
//       message.success('Registration successful, please log in');
//       setTab('login');
//     } catch (e) {
//       message.error(e.message || 'Registration failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Modal open={open} onCancel={onClose} footer={null} title="Welcome">
//       <Tabs
//         activeKey={tab}
//         onChange={setTab}
//         items={[
//           {
//             key: 'login',
//             label: 'Login',
//             children: (
//               <Form layout="vertical" onFinish={onLogin}>
//                 <Form.Item label="Username" name="username" rules={[{ required: true }]}>
//                   <Input size="large" />
//                 </Form.Item>
//                 <Form.Item label="Password" name="password" rules={[{ required: true }]}>
//                   <Input.Password size="large" />
//                 </Form.Item>
//                 <Button loading={loading} type="primary" htmlType="submit" block size="large">
//                   Sign In
//                 </Button>
//               </Form>
//             ),
//           },
//           {
//             key: 'register',
//             label: 'Register',
//             children: (
//               <Form layout="vertical" onFinish={onRegister}>
//                 <Form.Item label="Username" name="username" rules={[{ required: true }]}>
//                   <Input size="large" />
//                 </Form.Item>
//                 <Form.Item label="Password" name="password" rules={[{ required: true }]}>
//                   <Input.Password size="large" />
//                 </Form.Item>
//                 <Button loading={loading} type="primary" htmlType="submit" block size="large">
//                   Create Account
//                 </Button>
//               </Form>
//             ),
//           },
//         ]}
//       />
//     </Modal>
//   );
// }


import React, { useState } from 'react';
import { Modal, Tabs, Form, Input, Button, message } from 'antd';

export default function AuthModal({ open, onClose, onAuthed }) {
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(false);

  const onLogin = async (values) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // CRITICAL: This sends/receives cookies
        body: JSON.stringify(values),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      message.success('Login successful');
      onAuthed(data.user.username, data.user.role);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (values) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // CRITICAL: This sends/receives cookies
        body: JSON.stringify(values),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      message.success('Registration successful! You are now logged in.');
      onAuthed(data.user.username);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={500}
      style={{ top: 40 }}
    >
      <div style={{ padding: '12px 0' }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>Welcome to TechPulse</h2>
        <Tabs
          activeKey={authMode}
          onChange={setAuthMode}
          items={[
            {
              key: 'login',
              label: 'Login',
              children: (
                <Form layout="vertical" onFinish={onLogin}>
                  <Form.Item 
                    label="Username" 
                    name="username" 
                    rules={[{ required: true, message: 'Please enter your username' }]}
                  >
                    <Input size="large" placeholder="Enter username" />
                  </Form.Item>
                  <Form.Item 
                    label="Password" 
                    name="password" 
                    rules={[{ required: true, message: 'Please enter your password' }]}
                  >
                    <Input.Password size="large" placeholder="Enter password" />
                  </Form.Item>
                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    block 
                    size="large"
                    loading={loading}
                  >
                    Sign In
                  </Button>
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <span>New here? </span>
                    <Button 
                      type="link" 
                      onClick={() => setAuthMode('register')} 
                      style={{ padding: 0 }}
                    >
                      Create an account
                    </Button>
                  </div>
                </Form>
              )
            },
            {
              key: 'register',
              label: 'Register',
              children: (
                <Form layout="vertical" onFinish={onRegister}>
                  <Form.Item 
                    label="Username" 
                    name="username" 
                    rules={[{ required: true, message: 'Please choose a username' }]}
                  >
                    <Input size="large" placeholder="Choose a username" />
                  </Form.Item>
                  <Form.Item 
                    label="Email (optional)" 
                    name="email"
                  >
                    <Input size="large" placeholder="Enter email (optional)" />
                  </Form.Item>
                  <Form.Item 
                    label="Password" 
                    name="password" 
                    rules={[
                      { required: true, message: 'Please set a password' },
                      { min: 6, message: 'Password must be at least 6 characters' }
                    ]}
                  >
                    <Input.Password size="large" placeholder="Set a password" />
                  </Form.Item>
                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    block 
                    size="large"
                    loading={loading}
                  >
                    Create Account
                  </Button>
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <span>Already have an account? </span>
                    <Button 
                      type="link" 
                      onClick={() => setAuthMode('login')} 
                      style={{ padding: 0 }}
                    >
                      Sign in
                    </Button>
                  </div>
                </Form>
              )
            }
          ]}
        />
      </div>
    </Modal>
  );
}