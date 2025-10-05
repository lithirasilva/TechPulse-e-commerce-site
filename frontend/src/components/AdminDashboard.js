import React, { useState, useEffect } from 'react';
import {
  Layout,
  Menu,
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Upload,
  message,
  Tag,
  Space
} from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  ShoppingCartOutlined,
  UploadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;
const { TextArea } = Input;

export default function AdminDashboard({ user, onLogout }) {
  const [selectedMenu, setSelectedMenu] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [form] = Form.useForm();
  const [orderForm] = Form.useForm();

  // Fetch dashboard stats
  useEffect(() => {
    if (selectedMenu === 'dashboard') {
      fetch('http://localhost:5000/admin/stats', { credentials: 'include' })
        .then(res => res.json())
        .then(setStats)
        .catch(() => message.error('Failed to load stats'));
    }
  }, [selectedMenu]);

  // Fetch products
  useEffect(() => {
    if (selectedMenu === 'products') {
      setLoading(true);
      fetch('http://localhost:5000/products?limit=1000', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          setProducts(data.products || []);
          setLoading(false);
        })
        .catch(() => {
          message.error('Failed to load products');
          setLoading(false);
        });
    }
  }, [selectedMenu]);

  // Fetch users
  useEffect(() => {
    if (selectedMenu === 'users') {
      setLoading(true);
      fetch('http://localhost:5000/users?limit=1000', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          setUsers(data.users || []);
          setLoading(false);
        })
        .catch(() => {
          message.error('Failed to load users');
          setLoading(false);
        });
    }
  }, [selectedMenu]);

  // Fetch orders
  useEffect(() => {
    if (selectedMenu === 'orders') {
      setLoading(true);
      fetch('http://localhost:5000/orders?limit=1000', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          setOrders(data.orders || []);
          setLoading(false);
        })
        .catch(() => {
          message.error('Failed to load orders');
          setLoading(false);
        });
    }
  }, [selectedMenu]);

  // Handle product create/update
  const handleProductSubmit = async (values) => {
    try {
      const formData = new FormData();
      Object.keys(values).forEach(key => {
        if (key === 'features' && Array.isArray(values[key])) {
          formData.append(key, JSON.stringify(values[key]));
        } else if (key === 'image' && values[key]?.file) {
          formData.append('image', values[key].file.originFileObj);
        } else if (values[key] !== undefined && values[key] !== null) {
          formData.append(key, values[key]);
        }
      });

      const url = editingProduct
        ? `http://localhost:5000/products/${editingProduct._id}`
        : 'http://localhost:5000/products';
      
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        credentials: 'include',
        body: formData
      });

      if (!res.ok) throw new Error('Failed to save product');

      message.success(`Product ${editingProduct ? 'updated' : 'created'} successfully`);
      setModalVisible(false);
      setEditingProduct(null);
      form.resetFields();
      
      // Refresh products
      const productsRes = await fetch('http://localhost:5000/products?limit=1000', { credentials: 'include' });
      const data = await productsRes.json();
      setProducts(data.products || []);
    } catch (error) {
      message.error(error.message);
    }
  };

  // Handle product delete
  const handleDeleteProduct = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/products/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!res.ok) throw new Error('Failed to delete product');

      message.success('Product deleted successfully');
      setProducts(products.filter(p => p._id !== id));
    } catch (error) {
      message.error(error.message);
    }
  };

  // Handle order status update
  const handleOrderStatusUpdate = async (values) => {
    try {
      const res = await fetch(`http://localhost:5000/orders/${selectedOrder._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: values.status })
      });

      if (!res.ok) throw new Error('Failed to update order');

      message.success('Order status updated successfully');
      setOrderModalVisible(false);
      
      // Refresh orders
      const ordersRes = await fetch('http://localhost:5000/orders?limit=1000', { credentials: 'include' });
      const data = await ordersRes.json();
      setOrders(data.orders || []);
    } catch (error) {
      message.error(error.message);
    }
  };

  // Product columns
  const productColumns = [
    {
      title: 'Image',
      dataIndex: 'imageUrl',
      key: 'image',
      render: (url) => <img src={url || 'https://via.placeholder.com/50'} alt="product" style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4 }} />
    },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Brand', dataIndex: 'brand', key: 'brand' },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (price) => `$${price?.toFixed(2)}` },
    { title: 'Stock', dataIndex: 'stock', key: 'stock', render: (stock) => <Tag color={stock < 10 ? 'red' : 'green'}>{stock}</Tag> },
    { title: 'Category', dataIndex: 'category', key: 'category' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => {
            setEditingProduct(record);
            form.setFieldsValue(record);
            setModalVisible(true);
          }}>Edit</Button>
          <Button danger icon={<DeleteOutlined />} onClick={() => {
            Modal.confirm({
              title: 'Delete Product',
              content: 'Are you sure you want to delete this product?',
              onOk: () => handleDeleteProduct(record._id)
            });
          }}>Delete</Button>
        </Space>
      )
    }
  ];

  // User columns
  const userColumns = [
    { title: 'Username', dataIndex: 'username', key: 'username' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (role) => <Tag color={role === 'admin' ? 'gold' : 'blue'}>{role}</Tag> },
    { title: 'Created', dataIndex: 'createdAt', key: 'createdAt', render: (date) => new Date(date).toLocaleDateString() }
  ];

  // Order columns
  const orderColumns = [
    { title: 'Order ID', dataIndex: '_id', key: 'id', render: (id) => id.slice(-8) },
    { title: 'User', dataIndex: 'user', key: 'user' },
    { title: 'Total', dataIndex: 'total', key: 'total', render: (total) => `$${total?.toFixed(2)}` },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status',
      render: (status) => {
        const colors = {
          pending: 'orange',
          processing: 'blue',
          shipped: 'cyan',
          delivered: 'green',
          cancelled: 'red'
        };
        return <Tag color={colors[status]}>{status?.toUpperCase()}</Tag>;
      }
    },
    { title: 'Date', dataIndex: 'createdAt', key: 'date', render: (date) => new Date(date).toLocaleString() },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button onClick={() => {
          setSelectedOrder(record);
          orderForm.setFieldsValue({ status: record.status });
          setOrderModalVisible(true);
        }}>Update Status</Button>
      )
    }
  ];

  // Render content based on selected menu
  const renderContent = () => {
    switch (selectedMenu) {
      case 'dashboard':
        return (
          <>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card>
                  <Statistic title="Total Users" value={stats.totalUsers} prefix={<UserOutlined />} />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic title="Total Products" value={stats.totalProducts} prefix={<ShoppingOutlined />} />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic title="Total Orders" value={stats.totalOrders} prefix={<ShoppingCartOutlined />} />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic title="Revenue" value={stats.totalRevenue} prefix="$" precision={2} />
                </Card>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Card title="Recent Orders" style={{ marginBottom: 16 }}>
                  <Table
                    dataSource={stats.recentOrders || []}
                    columns={[
                      { title: 'ID', dataIndex: '_id', key: 'id', render: (id) => id.slice(-8) },
                      { title: 'User', dataIndex: 'user', key: 'user' },
                      { title: 'Total', dataIndex: 'total', key: 'total', render: (t) => `$${t?.toFixed(2)}` },
                      { title: 'Status', dataIndex: 'status', key: 'status' }
                    ]}
                    rowKey="_id"
                    pagination={false}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Low Stock Products">
                  <Table
                    dataSource={stats.lowStockProducts || []}
                    columns={[
                      { title: 'Name', dataIndex: 'name', key: 'name' },
                      { title: 'Stock', dataIndex: 'stock', key: 'stock', render: (s) => <Tag color="red">{s}</Tag> }
                    ]}
                    rowKey="_id"
                    pagination={false}
                  />
                </Card>
              </Col>
            </Row>
          </>
        );

      case 'products':
        return (
          <>
            <div style={{ marginBottom: 16 }}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => {
                setEditingProduct(null);
                form.resetFields();
                setModalVisible(true);
              }}>
                Add Product
              </Button>
            </div>
            <Card>
              <Table
                dataSource={products}
                columns={productColumns}
                rowKey="_id"
                loading={loading}
              />
            </Card>
          </>
        );

      case 'users':
        return (
          <Card>
            <Table
              dataSource={users}
              columns={userColumns}
              rowKey="_id"
              loading={loading}
            />
          </Card>
        );

      case 'orders':
        return (
          <Card>
            <Table
              dataSource={orders}
              columns={orderColumns}
              rowKey="_id"
              loading={loading}
            />
          </Card>
        );

      default:
        return null;
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p>You must be an administrator to access this page.</p>
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible>
        <div style={{ height: 32, margin: 16, color: 'white', fontSize: 18, fontWeight: 'bold' }}>
          Admin Panel
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedMenu]}
          onClick={({ key }) => setSelectedMenu(key)}
          items={[
            { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
            { key: 'products', icon: <ShoppingOutlined />, label: 'Products' },
            { key: 'orders', icon: <ShoppingCartOutlined />, label: 'Orders' },
            { key: 'users', icon: <UserOutlined />, label: 'Users' }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
          <Space>
            <span>Welcome, {user.username}</span>
            <Button onClick={onLogout}>Logout</Button>
          </Space>
        </Header>

        <Content style={{ margin: 24 }}>
          {renderContent()}
        </Content>
      </Layout>

      {/* Product Modal */}
      <Modal
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingProduct(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form form={form} layout="vertical" onFinish={handleProductSubmit}>
          <Form.Item name="name" label="Product Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="brand" label="Brand" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="price" label="Price" rules={[{ required: true }]}>
                <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="stock" label="Stock" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="Description">
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item name="warranty" label="Warranty">
            <Input />
          </Form.Item>
          <Form.Item name="image" label="Product Image">
            <Upload beforeUpload={() => false} maxCount={1}>
              <Button icon={<UploadOutlined />}>Select Image</Button>
            </Upload>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingProduct ? 'Update' : 'Create'} Product
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingProduct(null);
                form.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Order Status Modal */}
      <Modal
        title="Update Order Status"
        open={orderModalVisible}
        onCancel={() => setOrderModalVisible(false)}
        footer={null}
      >
        <Form form={orderForm} onFinish={handleOrderStatusUpdate}>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="pending">Pending</Select.Option>
              <Select.Option value="processing">Processing</Select.Option>
              <Select.Option value="shipped">Shipped</Select.Option>
              <Select.Option value="delivered">Delivered</Select.Option>
              <Select.Option value="cancelled">Cancelled</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">Update</Button>
              <Button onClick={() => setOrderModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}