import React, { useEffect, useMemo, useState } from 'react';
import {
  Typography,
  Card,
  List,
  Row,
  Col,
  Input,
  DatePicker,
  Select,
  Tag,
  Space,
  Button,
  Divider,
  Empty,
  message
} from 'antd';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

function downloadCSV(order, productsById) {
  const rows = [
    ['Order ID', order._id],
    ['Date', new Date(order.createdAt).toLocaleString()],
    ['Status', order.status || 'N/A'],
    [],
    ['Item', 'Qty', 'Unit Price', 'Line Total']
  ];
  let total = 0;
  for (const it of order.products) {
    const prod = productsById[it.productId?._id || it.productId] || {};
    const name = prod.name || `Product ${it.productId}`;
    const price = Number(prod.price || 0);
    const line = price * (it.quantity || 1);
    total += line;
    rows.push([name, String(it.quantity || 1), `$${price.toFixed(2)}`, `$${line.toFixed(2)}`]);
  }
  rows.push([], ['Total', '', '', `$${(order.total ?? total).toFixed(2)}`]);

  const csv = rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `order_${order._id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function OrdersPage({ user }) {
  const [orders, setOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    if (!user) return;
    
    // Use new endpoint with authentication
    fetch(`http://localhost:5000/orders/user/${encodeURIComponent(user)}`, {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => {
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => message.error('Failed to load orders'));
    
    // Fetch products
    fetch('http://localhost:5000/products')
      .then(res => res.json())
      .then(data => {
        if (data.products && Array.isArray(data.products)) {
          setAllProducts(data.products);
        } else if (Array.isArray(data)) {
          setAllProducts(data);
        }
      })
      .catch(() => {});
  }, [user]);

  const productsById = useMemo(() => {
    const m = {};
    for (const p of allProducts) m[p._id] = p;
    return m;
  }, [allProducts]);

  const filtered = useMemo(() => {
    let list = [...orders];

    if (dateRange && dateRange[0] && dateRange[1]) {
      const start = dateRange[0].startOf('day').toDate().getTime();
      const end = dateRange[1].endOf('day').toDate().getTime();
      list = list.filter(o => {
        const t = new Date(o.createdAt).getTime();
        return t >= start && t <= end;
      });
    }

    if (keyword.trim()) {
      const q = keyword.trim().toLowerCase();
      list = list.filter(o => {
        if ((o._id || '').toLowerCase().includes(q)) return true;
        if ((o.status || '').toLowerCase().includes(q)) return true;
        return (o.products || []).some(it => {
          const prodId = it.productId?._id || it.productId;
          const prod = productsById[prodId] || it.productId || {};
          const nameMatch = (prod.name || '').toLowerCase().includes(q);
          const catMatch = (prod.category || '').toLowerCase().includes(q);
          return nameMatch || catMatch;
        });
      });
    }

    if (sort === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (sort === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (sort === 'totalHigh') list.sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    if (sort === 'totalLow') list.sort((a, b) => (a.total ?? 0) - (b.total ?? 0));

    return list;
  }, [orders, dateRange, keyword, sort, productsById]);

  if (!user) {
    return (
      <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
        <Title level={2}>My Orders</Title>
        <Card>Please log in to view order history.</Card>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: '24px auto', padding: '0 16px' }}>
      <Title level={2} style={{ marginBottom: 12 }}>My Orders</Title>

      <Card style={{ borderRadius: 12, marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={8}>
            <Input
              allowClear
              size="large"
              placeholder="Search by product, status, or order ID"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
            />
          </Col>
          <Col xs={24} md={8}>
            <RangePicker
              onChange={setDateRange}
              style={{ width: '100%' }}
              size="large"
              disabledDate={(d) => d && d > dayjs()}
            />
          </Col>
          <Col xs={24} md={8}>
            <Select
              size="large"
              value={sort}
              onChange={setSort}
              style={{ width: '100%' }}
              options={[
                { label: 'Newest first', value: 'newest' },
                { label: 'Oldest first', value: 'oldest' },
                { label: 'Total: High to Low', value: 'totalHigh' },
                { label: 'Total: Low to High', value: 'totalLow' },
              ]}
            />
          </Col>
        </Row>
      </Card>

      {!filtered.length ? (
        <Empty description="No orders found with the selected filters" />
      ) : (
        filtered.map((o) => {
          const created = new Date(o.createdAt);
          const statusColor = {
            pending: 'orange',
            processing: 'blue',
            shipped: 'cyan',
            delivered: 'green',
            cancelled: 'red'
          }[o.status] || 'default';
          
          return (
            <Card key={o._id} style={{ marginBottom: 16, borderRadius: 12 }}>
              <Row justify="space-between" align="middle">
                <Col>
                  <Space direction="vertical" size={0}>
                    <Text strong>Order ID: {o._id}</Text>
                    <Text type="secondary">Date: {created.toLocaleString()}</Text>
                  </Space>
                </Col>
                <Col>
                  <Space>
                    <Tag color={statusColor}>{(o.status || 'pending').toUpperCase()}</Tag>
                    <Tag color="blue">Items: {(o.products || []).reduce((s, it) => s + (it.quantity || 1), 0)}</Tag>
                    <Tag color="geekblue">Total: ${Number(o.total || 0).toFixed(2)}</Tag>
                    <Button onClick={() => downloadCSV(o, productsById)}>Download receipt</Button>
                  </Space>
                </Col>
              </Row>

              <Divider style={{ margin: '12px 0' }} />

              <List
                itemLayout="horizontal"
                dataSource={o.products || []}
                renderItem={(it) => {
                  const prodId = it.productId?._id || it.productId;
                  const prod = productsById[prodId] || it.productId || {};
                  const img = prod.imageUrl || 'https://via.placeholder.com/64';
                  const price = Number(prod.price || 0);
                  return (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<img src={img} alt={prod.name || prodId} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} />}
                        title={
                          <Space direction="vertical" size={0}>
                            <Text>{prod.name || `Product ${prodId}`}</Text>
                            <Text type="secondary">{(prod.category || '').toUpperCase()}</Text>
                          </Space>
                        }
                        description={
                          <Space size="large">
                            <Text>Qty: {it.quantity || 1}</Text>
                            <Text>Unit: ${price.toFixed(2)}</Text>
                            <Text strong>Line: ${(price * (it.quantity || 1)).toFixed(2)}</Text>
                          </Space>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            </Card>
          );
        })
      )}
    </div>
  );
}