import React from 'react';
import { Card } from 'antd';
import { useNavigate } from 'react-router-dom';

// Curated brands and their logo URLs (edit this list as needed)
const FEATURED_BRANDS = [
  { name: 'Apple',   logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
  { name: 'Samsung', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Samsung_wordmark.svg' },
  { name: 'Lenovo',  logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7_KLydK0uRjpESB2xXdmlQFWqcH_HEZQEwA&s' },
  { name: 'Asus',    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ASUS_Logo.svg' },
  { name: 'Harman',  logo: 'https://cdn.worldvectorlogo.com/logos/harman-kardon.svg' },
  { name: 'Sony',    logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZtjH0IK7ntmpKw0-KtmsMItFeg4NYYnwWDA&s' },
  { name: 'Bose',    logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKhR40otbMgGoNIvM72hQfWmgLQerguJEqAQ&s' },
  { name: 'JBL',     logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpcrLLDeVmbr4FHL8zzV1hw-2pk50aFwJ-8w&s' },
];

export default function BrandGrid() {
  const navigate = useNavigate();

  const handleClick = (brand) =>
    navigate(`/search?brand=${encodeURIComponent(brand)}&q=${encodeURIComponent(brand)}`);

  return (
    <section style={{ background: '#fff', borderRadius: 16, padding: 16, boxShadow: '0 6px 18px rgba(0,0,0,0.06)' }}>
      <h3 style={{ margin: 0, fontSize: 24, lineHeight: 1.2 }}>Our Brands</h3>
      <p style={{ marginTop: 4, color: '#6b7280' }}>
        Discover the latest products from a wide range of electronic brands.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          marginTop: 12,
        }}
      >
        {FEATURED_BRANDS.map(({ name, logo }) => (
          <button
            key={name}
            onClick={() => handleClick(name)}
            aria-label={`Browse ${name}`}
            style={{
              borderRadius: 16,
              border: '1px solid #eef2f7',
              background: '#fff',
              height: 128,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform .12s ease, box-shadow .12s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 22px rgba(0,0,0,.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <img
              src={logo}
              alt={name}
              loading="lazy"
              onError={(ev) => { ev.currentTarget.style.display = 'none'; ev.currentTarget.nextSibling.style.display = 'block'; }}
              style={{ maxWidth: '70%', maxHeight: 64, objectFit: 'contain' }}
            />
            <span style={{ display: 'none', fontWeight: 700, color: '#0f172a' }}>{name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
