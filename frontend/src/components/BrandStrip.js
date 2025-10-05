import React, { useMemo } from 'react';
import { Carousel, Card } from 'antd';

const BRAND_LIST = [
  { name: 'Apple', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
  { name: 'Samsung', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Samsung_wordmark.svg' },
  { name: 'Lenovo', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Lenovo_red_logo.svg' },
  { name: 'Asus', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ASUS_Logo.svg' },
  { name: 'LG', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/20/LG_logo_%282015%29.svg' },
  { name: 'Sony', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Sony_logo.svg' },
  { name: 'Bose', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Bose_logo.svg' },
  { name: 'JBL', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/19/JBL_logo.svg' },
];

export default function BrandStrip({ brands = BRAND_LIST, perSlide = 5 }) {
  const groups = useMemo(() => {
    const arr = [];
    for (let i = 0; i < brands.length; i += perSlide) arr.push(brands.slice(i, i + perSlide));
    return arr.length ? arr : [brands];
  }, [brands, perSlide]);

  return (
    <div style={{ borderRadius: 12, background: '#fff', padding: 8 }}>
      <Carousel autoplay dots>
        {groups.map((group, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 16, justifyContent: 'space-between', minHeight: 110 }}>
            {group.map(b => (
              <Card
                key={b.name}
                hoverable
                style={{ flex: 1, textAlign: 'center', borderRadius: 12, boxShadow: '0 3px 10px rgba(0,0,0,.04)' }}
                bodyStyle={{ padding: 12 }}
              >
                <div style={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src={b.logo}
                    alt={b.name}
                    onError={(ev) => { ev.currentTarget.style.display = 'none'; ev.currentTarget.nextSibling.style.display = 'block'; }}
                    style={{ maxHeight: 48, maxWidth: 140, objectFit: 'contain' }}
                  />
                  <div style={{ display: 'none', fontWeight: 600 }}>{b.name}</div>
                </div>
              </Card>
            ))}
          </div>
        ))}
      </Carousel>
    </div>
  );
}
