import React from 'react';
import { Link } from 'react-router-dom';

// REQUIREMENT: Component Modularity — PropertyCard is a standalone reusable block
const PropertyCard = ({ property, showActions = false, onDelete }) => {
  const { _id, title, price, city, country, type, listingType, images } = property;

  return (
    <div className="property-card">
      <div className="property-card__image">
        <img
          src={images?.[0] || 'https://placehold.co/400x220?text=No+Image'}
          alt={title}
          onError={(e) => { e.target.src = 'https://placehold.co/400x220?text=No+Image'; }}
        />
        <span className={`listing-badge listing-badge--${listingType}`}>
          {listingType === 'rent' ? 'For Rent' : 'For Sale'}
        </span>
      </div>

      <div className="property-card__body">
        <span className="type-pill">{type}</span>
        <h3 className="property-card__title">{title}</h3>
        <p className="property-card__location">📍 {city}, {country}</p>
        <p className="property-card__price">FCFA {price.toLocaleString()}</p>
      </div>

      <div className="property-card__footer">
        <Link to={`/properties/${_id}`} className="btn btn-outline btn-sm">
          View Details
        </Link>
        {showActions && (
          <>
            <Link to={`/dashboard/edit/${_id}`} className="btn btn-secondary btn-sm">
              Edit
            </Link>
            <button
              onClick={() => onDelete(_id)}
              className="btn btn-danger btn-sm"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;
