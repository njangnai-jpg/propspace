import React from 'react';

// REQUIREMENT: Component Modularity — InputField is a reusable element
// (The lecturer specifically listed InputField as an example of modularity)
const InputField = ({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  disabled = false,
  error = '',
  rows,         // if rows is set, renders a <textarea>
  children,     // allows <select> children
  as,           // 'select' to render a <select>
}) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`form-group${error ? ' form-group--error' : ''}`}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required"> *</span>}
        </label>
      )}

      {as === 'select' ? (
        <select
          id={inputId}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="form-control"
        >
          {children}
        </select>
      ) : rows ? (
        <textarea
          id={inputId}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          rows={rows}
          className="form-control"
        />
      ) : (
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`form-control${disabled ? ' form-control--disabled' : ''}`}
        />
      )}

      {error && <p className="form-error">{error}</p>}
    </div>
  );
};

export default InputField;
