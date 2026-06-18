import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import InputField from '../components/InputField';

// REQUIREMENT: Registration with unique email, username, and secure (hashed) password
const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]       = useState({ username: '', email: '', password: '', name: '' });
  const [errors, setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // REQUIREMENT: Form Validation
  const validate = () => {
    const errs = {};
    if (!form.username)             errs.username = 'Username is required';
    else if (form.username.length < 3) errs.username = 'Username must be at least 3 characters';
    if (!form.email)                errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password)             errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-card__title">Create Account</h2>
        <p className="auth-card__subtitle">Join PropSpace and start listing today</p>

        {apiError && <div className="alert alert--error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <InputField
            label="Full Name"
            id="name"
            value={form.name}
            onChange={handleChange('name')}
            placeholder="John Doe"
          />
          <InputField
            label="Username"
            id="username"
            value={form.username}
            onChange={handleChange('username')}
            placeholder="johndoe"
            required
            error={errors.username}
          />
          <InputField
            label="Email"
            id="email"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="you@example.com"
            required
            error={errors.email}
          />
          <InputField
            label="Password"
            id="password"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="Minimum 6 characters"
            required
            error={errors.password}
          />

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
