import React, { useState } from 'react';
import { useProperties } from '../hooks/useProperties';
import PropertyCard from '../components/PropertyCard';
import FilterSidebar from '../components/FilterSidebar';

// REQUIREMENT: Public Feed — anyone (even unauthenticated) can browse and filter
const HomePage = () => {
  const [filters, setFilters] = useState({});
  const { properties, loading, error } = useProperties(filters);

  return (
    <div className="page">
      <div className="page__header">
        <h1>Find Your Next Property</h1>
        <p>Browse available rentals and properties for sale</p>
      </div>

      <div className="browse-layout">
        <FilterSidebar onFilter={setFilters} />

        <main className="browse-layout__results">
          {/* REQUIREMENT: Asynchronous UX State Handlers */}

          {/* Loading state */}
          {loading && (
            <div className="async-state">
              <div className="spinner"></div>
              <p>Loading listings...</p>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="async-state async-state--error">
              <span className="async-state__icon">⚠</span>
              <p>{error}</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && properties.length === 0 && (
            <div className="async-state async-state--empty">
              <span className="async-state__icon">🔍</span>
              <p>No properties match your filters.</p>
              <small>Try adjusting the city, price range, or type.</small>
            </div>
          )}

          {/* Results */}
          {!loading && !error && properties.length > 0 && (
            <>
              <p className="results-count">
                {properties.length} listing{properties.length !== 1 ? 's' : ''} found
              </p>
              <div className="property-grid">
                {properties.map((p) => (
                  <PropertyCard key={p._id} property={p} />
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default HomePage;
