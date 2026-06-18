import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axiosInstance';

const PropertyDetailPage = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  // REQUIREMENT: Lifecycle initialization + memory cleanup
  useEffect(() => {
    let cancelled = false;

    api.get(`/properties/${id}`)
      .then((res) => { if (!cancelled) setProperty(res.data.property); })
      .catch((err) => {
        if (!cancelled)
          setError(err.response?.data?.message || 'Property not found');
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; }; // teardown
  }, [id]);

  if (loading) return (
    <div className="page async-state"><div className="spinner"></div><p>Loading property...</p></div>
  );
  if (error) return (
    <div className="page async-state async-state--error">
      <span className="async-state__icon">⚠</span><p>{error}</p>
      <Link to="/" className="btn btn-outline" style={{ marginTop: '1rem' }}>Back to Listings</Link>
    </div>
  );
  if (!property) return null;

  const { title, description, price, city, country, type, listingType, images, owner, createdAt } = property;

  return (
    <div className="page">
      <Link to="/" className="btn btn-ghost back-link">← Back to Listings</Link>

      <div className="detail-layout">
        <div className="detail-images">
          {images?.length > 0
            ? images.map((src, i) => (
                <img key={i} src={src} alt={`${title} image ${i + 1}`}
                  onError={(e) => { e.target.src = 'https://placehold.co/800x420?text=No+Image'; }} />
              ))
            : <img src="https://placehold.co/800x420?text=No+Image" alt="No preview available" />
          }
        </div>

        <div className="detail-info">
          <div className="detail-meta">
            <span className={`listing-badge listing-badge--${listingType}`}>
              {listingType === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            <span className="type-pill">{type}</span>
          </div>

          <h1 className="detail-title">{title}</h1>
          <p className="detail-price">FCFA {price.toLocaleString()}</p>
          <p className="detail-location">📍 {city}, {country}</p>
          <p className="detail-description">{description}</p>

          <div className="detail-owner">
            <strong>Listed by:</strong> {owner?.name || owner?.username}
            <br />
            <small>Posted {new Date(createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetailPage;
