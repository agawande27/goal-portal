// Utility functions for the frontend

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusColor = (status) => {
  const colors = {
    DRAFT: 'bg-gray-100 text-gray-800',
    SUBMITTED: 'bg-blue-100 text-blue-800',
    APPROVED: 'bg-emerald-100 text-emerald-800',
    REJECTED: 'bg-red-100 text-red-800',
    REWORK_REQUESTED: 'bg-yellow-100 text-yellow-800',
    LOCKED: 'bg-purple-100 text-purple-800',
    ON_TRACK: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    NOT_STARTED: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export const getStatusLabel = (status) => {
  const labels = {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    REWORK_REQUESTED: 'Rework Requested',
    LOCKED: 'Locked',
    ON_TRACK: 'On Track',
    COMPLETED: 'Completed',
    NOT_STARTED: 'Not Started',
  };
  return labels[status] || status;
};

export const getUoMLabel = (uomType) => {
  const labels = {
    NUMERIC: 'Numeric',
    PERCENTAGE: 'Percentage',
    TIMELINE: 'Timeline',
    ZERO_BASED: 'Zero-based',
  };
  return labels[uomType] || uomType;
};

export const getRoleLabel = (role) => {
  const labels = {
    EMPLOYEE: 'Employee',
    MANAGER: 'Manager',
    ADMIN: 'Admin',
  };
  return labels[role] || role;
};

export const calculateProgressPercentage = (achievement, target, uomType) => {
  if (!achievement || !target) return 0;

  switch (uomType) {
    case 'NUMERIC':
    case 'PERCENTAGE':
      return Math.min((achievement / target) * 100, 100);
    case 'ZERO_BASED':
      return achievement === 0 ? 100 : 0;
    case 'TIMELINE':
      return 50; // Placeholder, would need actual dates
    default:
      return 0;
  }
};

export const getInitials = (firstName, lastName) => {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
};

export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const calculateAverageProgressScore = (goals) => {
  if (goals.length === 0) return 0;
  const sum = goals.reduce((acc, goal) => acc + (goal.progressScore || 0), 0);
  return Math.round(sum / goals.length);
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const getQuarterLabel = (cycleType) => {
  const labels = {
    GOAL_SETTING: 'Goal Setting',
    Q1: 'Q1',
    Q2: 'Q2',
    Q3: 'Q3',
    Q4: 'Q4',
  };
  return labels[cycleType] || cycleType;
};
