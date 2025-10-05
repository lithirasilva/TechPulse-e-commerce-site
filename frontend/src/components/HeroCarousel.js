import React from 'react';
import { Carousel } from 'antd';

export default function HeroCarousel({ images }) {
  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
      <Carousel autoplay dots>
        {images.map((img, idx) => (
          <div key={idx}>
            <img src={img} alt={`Slide ${idx + 1}`} style={{ width: '100%', height: 360, objectFit: 'cover' }} />
          </div>
        ))}
      </Carousel>
    </div>
  );
}
