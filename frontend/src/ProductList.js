import React, { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Button, Container, Stack } from '@mui/material';


function ProductList({ onSelectProduct }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading products...</div>;
  if (products.length === 0) return <div>No products found.</div>;

   return (
    <Container maxWidth="sm">
      <Typography variant="h4" gutterBottom>Products</Typography>
      <Stack spacing={2}>
        {products.map(product => (
          <Card key={product._id} variant="outlined">
            <CardContent>
              <Typography variant="h6">{product.name}</Typography>
              <Typography color="text.secondary">${product.price.toFixed(2)}</Typography>
              <Button size="small" variant="contained" sx={{ mt: 1 }} onClick={() => onSelectProduct(product)}>
                View Details
              </Button>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Container>
  );
}

export default ProductList;
