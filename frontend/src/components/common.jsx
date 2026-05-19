import { getStatusColor, getStatusLabel } from '../utils/helpers';

// Badge component
export const Badge = ({ status, variant = 'default' }) => {
  const colorClass = getStatusColor(status);
  return (
    <span className={`badge ${colorClass}`}>
      {getStatusLabel(status)}
    </span>
  );
};

// Button component
export const Button = ({ children, variant = 'primary', disabled = false, loading = false, ...props }) => {
  const baseClass = 'btn';
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    outline: 'btn-outline',
  }[variant] || 'btn-primary';

  return (
    <button
      className={`${baseClass} ${variantClass} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="spinner"></span>}
      {children}
    </button>
  );
};

// Card component
export const Card = ({ children, className = '', ...props }) => {
  return (
    <div className={`card ${className}`} {...props}>
      {children}
    </div>
  );
};

// Input component
export const Input = ({ label, error, ...props }) => {
  return (
    <div className="mb-4">
      {label && <label className="label">{label}</label>}
      <input className={`input ${error ? 'border-red-500' : ''}`} {...props} />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

// TextArea component
export const TextArea = ({ label, error, ...props }) => {
  return (
    <div className="mb-4">
      {label && <label className="label">{label}</label>}
      <textarea
        className={`input min-h-32 ${error ? 'border-red-500' : ''}`}
        {...props}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

// Select component
export const Select = ({ label, options = [], error, ...props }) => {
  return (
    <div className="mb-4">
      {label && <label className="label">{label}</label>}
      <select className={`input ${error ? 'border-red-500' : ''}`} {...props}>
        <option value="">Select an option</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

// Loading spinner
export const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center">
        <div className="inline-block">
          <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <p className="ml-3 mt-2 text-gray-600">Loading...</p>
      </div>
    </div>
  );
};

// Empty state
export const EmptyState = ({ title = 'No data found', description = '' }) => {
  return (
    <div className="text-center py-12">
      <p className="text-lg font-medium text-gray-900">{title}</p>
      {description && <p className="text-gray-600 mt-2">{description}</p>}
    </div>
  );
};

// Alert component
export const Alert = ({ type = 'info', title, message, onClose }) => {
  const colors = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <div className={`border rounded-lg p-4 mb-4 ${colors[type] || colors.info}`}>
      <div className="flex justify-between items-start">
        <div>
          {title && <h3 className="font-semibold">{title}</h3>}
          {message && <p className="text-sm mt-1">{message}</p>}
        </div>
        {onClose && (
          <button onClick={onClose} className="text-xl opacity-50 hover:opacity-100">
            ×
          </button>
        )}
      </div>
    </div>
  );
};
