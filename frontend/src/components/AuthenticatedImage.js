import React, { useEffect, useState } from 'react';
import api from '../services/api';

function AuthenticatedImage({ src, alt, className }) {
  const [imageSrc, setImageSrc] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    let objectUrl = null;

    const loadImage = async () => {
      try {
        const response = await api.get(src, { responseType: 'blob' });
        objectUrl = URL.createObjectURL(response.data);
        setImageSrc(objectUrl);
        setError(false);
      } catch (err) {
        setError(true);
      }
    };

    if (src) loadImage();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (error) {
    return (
      <div className={`bg-light d-flex align-items-center justify-content-center unknown-image ${className || ''}`}>
        No Image
      </div>
    );
  }

  if (!imageSrc) {
    return (
      <div className={`bg-light d-flex align-items-center justify-content-center unknown-image ${className || ''}`}>
        Loading...
      </div>
    );
  }

  return <img src={imageSrc} alt={alt} className={className} />;
}

export default AuthenticatedImage;
