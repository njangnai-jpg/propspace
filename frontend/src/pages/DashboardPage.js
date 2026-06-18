import React from 'react';
import { Link } from 'react-router-dom';
import { useMyProperties } from '../hooks/useProperties';
import PropertyCard from '../components/PropertyCard';
import api from '../api/axiosInstance';

// REQUIREMENT: Private Feed — authenticated users see ONLY their own listings
const DashboardPage = () => {
  const { properties, loading, error, refetch } = useMyProperties();

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.delete(`/properties/${id}`);
      refetch(); // refresh the list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete listing');
    }
  };

  return (
    <div className="page">
      <div className="page__header dashboard-header">
        <div>
          <h1>My Listings</h1>
          <p>Manage your property portfolio</p>
        </div>
        <Link to="/dashboard/create" className="btn btn-primary">
          + Add New Listing
        </Link>
      </div>

      {/* REQUIREMENT: Loading state */}
      {loading && (
        <div className="async-state">
          <div className="spinner"></div>
          <p>Loading your listings...</p>
        </div>
      )}

      {/* REQUIREMENT: Error state */}
      {!loading && error && (
        <div className="async-state async-state--error">
          <span className="async-state__icon">⚠</span>
          <p>{error}</p>
        </div>
      )}

      {/* REQUIREMENT: Empty state */}
      {!loading && !error && properties.length === 0 && (
        <div className="async-state async-state--empty">
          <span className="async-state__icon">🏘</span>
          <p>You haven't listed any properties yet.</p>
          <Link to="/dashboard/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Create Your First Listing
          </Link>
        </div>
      )}

      {/* Results */}
      {!loading && !error && properties.length > 0 && (
        <div className="property-grid">
          {properties.map((p) => (
            <PropertyCard
              key={p._id}
              property={p}
              showActions
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
