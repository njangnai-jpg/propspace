import React, { useState } from 'react';

// REQUIREMENT: Component Modularity — FilterSidebar is a reusable element
// REQUIREMENT: Public feed — filter by city OR price range
const FilterSidebar = ({ onFilter }) => {
  const [filters, setFilters] = useState({
    city: '', minPrice: '', maxPrice: '', type: '', listingType: '',
  });

  const handleChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Strip empty strings before sending to parent
    const clean = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '')
    );
    onFilter(clean);
  };

  const handleReset = () => {
    const empty = { city: '', minPrice: '', maxPrice: '', type: '', listingType: '' };
    setFilters(empty);
    onFilter({});
  };

  return (
    <aside className="filter-sidebar">
      <h3 className="filter-sidebar__heading">Filter Listings</h3>
      <form onSubmit={handleSubmit} noValidate>

        <div className="form-group">
          <label htmlFor="f-city">City</label>
          <input
            id="f-city"
            name="city"
            value={filters.city}
            onChange={handleChange}
            placeholder="e.g. Lagos"
          />
        </div>

        <div className="form-group">
          <label htmlFor="f-min">Min Price (FCFA)</label>
          <input
            id="f-min"
            name="minPrice"
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={handleChange}
            placeholder="0"
          />
        </div>

        <div className="form-group">
         <label htmlFor="f-max">Max Price (FCFA)</label>
          <input
            id="f-max"
            name="maxPrice"
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={handleChange}
            placeholder="Any"
          />
        </div>

        <div className="form-group">
          <label htmlFor="f-type">Property Type</label>
          <select id="f-type" name="type" value={filters.type} onChange={handleChange}>
            <option value="">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Studio">Studio</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="f-listing">Listing</label>
          <select id="f-listing" name="listingType" value={filters.listingType} onChange={handleChange}>
            <option value="">Rent & Sale</option>
            <option value="rent">For Rent</option>
            <option value="sale">For Sale</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary btn-full">
          Apply Filters
        </button>
        <button type="button" className="btn btn-outline btn-full" onClick={handleReset}>
          Reset
        </button>
      </form>
    </aside>
  );
};

export default FilterSidebar;
