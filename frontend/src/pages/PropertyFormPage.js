import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosInstance';
import InputField from '../components/InputField';

const BLANK = {
  title: '', description: '', price: '',
  city: '', country: '', type: 'Apartment',
  listingType: 'rent', images: '',
};

// REQUIREMENT: Create & Update listings
// REQUIREMENT: Form Validation — prevent incomplete/broken data before hitting the network
const PropertyFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm]         = useState(BLANK);
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving]     = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  // Load existing data when editing — lifecycle init + memory cleanup
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;

    api.get(`/properties/${id}`)
      .then((res) => {
        if (cancelled) return;
        const p = res.data.property;
        setForm({
          title: p.title,
          description: p.description,
          price: String(p.price),
          city: p.city,
          country: p.country,
          type: p.type,
          listingType: p.listingType,
          images: p.images?.join(', ') || '',
        });
      })
      .catch(() => setApiError('Failed to load property data'))
      .finally(() => { if (!cancelled) setFetching(false); });

    return () => { cancelled = true; }; // teardown
  }, [id, isEdit]);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // REQUIREMENT: Form Validation
  const validate = () => {
    const errs = {};
    if (!form.title.trim())                          errs.title       = 'Title is required';
    if (!form.description.trim())                    errs.description = 'Description is required';
    if (!form.price || isNaN(form.price) || Number(form.price) < 0)
                                                     errs.price       = 'A valid price is required';
    if (!form.city.trim())                           errs.city        = 'City is required';
    if (!form.country.trim())                        errs.country     = 'Country is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const payload = {
      ...form,
      price: Number(form.price),
      images: form.images
        ? form.images.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/properties/${id}`, payload);
      } else {
        await api.post('/properties', payload);
      }
      navigate('/dashboard');
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      setApiError(
        serverErrors
          ? serverErrors.map((e) => e.msg).join(' • ')
          : err.response?.data?.message || 'Failed to save listing'
      );
    } finally {
      setSaving(false);
    }
  };

  if (fetching) return (
    <div className="page async-state"><div className="spinner"></div><p>Loading listing...</p></div>
  );

  return (
    <div className="page">
      <div className="form-page-wrap">
        <h1 className="form-page-title">
          {isEdit ? 'Edit Listing' : 'Create New Listing'}
        </h1>

        {apiError && <div className="alert alert--error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate className="property-form">
          <InputField
            label="Title"
            id="title"
            value={form.title}
            onChange={handleChange('title')}
            placeholder="e.g. Modern 2-bedroom apartment"
            required
            error={errors.title}
          />

          <InputField
            label="Description"
            id="description"
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Describe the property in detail..."
            required
            rows={4}
            error={errors.description}
          />

          <div className="form-row">
            <InputField
              label="Price ($)"
              id="price"
              type="number"
              value={form.price}
              onChange={handleChange('price')}
              placeholder="500"
              required
              error={errors.price}
            />
            <InputField
              label="Listing Type"
              id="listingType"
              as="select"
              value={form.listingType}
              onChange={handleChange('listingType')}
            >
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
            </InputField>
          </div>

          <div className="form-row">
            <InputField
              label="City"
              id="city"
              value={form.city}
              onChange={handleChange('city')}
              placeholder="Lagos"
              required
              error={errors.city}
            />
            <InputField
              label="Country"
              id="country"
              value={form.country}
              onChange={handleChange('country')}
              placeholder="Nigeria"
              required
              error={errors.country}
            />
          </div>

          <InputField
            label="Property Type"
            id="type"
            as="select"
            value={form.type}
            onChange={handleChange('type')}
          >
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Studio">Studio</option>
          </InputField>

          <InputField
            label="Image URLs (comma-separated, optional)"
            id="images"
            value={form.images}
            onChange={handleChange('images')}
            placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
          />

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Listing' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyFormPage;
