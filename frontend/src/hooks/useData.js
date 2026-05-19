import { useState, useEffect } from 'react';
import { goalAPI, quarterlyAPI, approvalAPI, adminAPI } from '../services/api';
import { toast } from 'react-toastify';

export const useGoalSheet = (sheetId) => {
  const [goalSheet, setGoalSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!sheetId) return;

    const fetchGoalSheet = async () => {
      try {
        setLoading(true);
        const response = await goalAPI.getGoalSheet(sheetId);
        setGoalSheet(response.data.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch goal sheet');
        toast.error('Failed to fetch goal sheet');
      } finally {
        setLoading(false);
      }
    };

    fetchGoalSheet();
  }, [sheetId]);

  return { goalSheet, loading, error, refetch: () => fetchGoalSheet?.() };
};

export const useUserGoalSheets = (userId, skip = 0, take = 10) => {
  const [sheets, setSheets] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const fetchSheets = async () => {
      try {
        setLoading(true);
        const response = await goalAPI.getUserGoalSheets(userId, { skip, take });
        setSheets(response.data.data);
        setTotal(response.data.pagination.total);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch goal sheets');
      } finally {
        setLoading(false);
      }
    };

    fetchSheets();
  }, [userId, skip, take]);

  return { sheets, total, loading, error };
};

export const useCycle = () => {
  const [cycle, setCycle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCycle = async () => {
      try {
        const response = await goalAPI.getActiveCycle();
        setCycle(response.data.data);
      } catch (err) {
        console.error('Failed to fetch active cycle', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCycle();
  }, []);

  return { cycle, loading };
};

export const useDashboard = (type = 'employee') => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        let response;

        if (type === 'employee') {
          const user = JSON.parse(localStorage.getItem('user'));
          response = await quarterlyAPI.getEmployeeDashboard(user.id);
        } else if (type === 'manager') {
          response = await quarterlyAPI.getManagerDashboard();
        } else if (type === 'admin') {
          response = await adminAPI.getDashboardOverview();
        }

        setDashboard(response.data.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [type]);

  return { dashboard, loading, error };
};

export const useCycles = (skip = 0, take = 10) => {
  const [cycles, setCycles] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCycles = async () => {
      try {
        const response = await adminAPI.getCycles({ skip, take });
        setCycles(response.data.data);
        setTotal(response.data.pagination.total);
      } catch (err) {
        console.error('Failed to fetch cycles', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCycles();
  }, [skip, take]);

  return { cycles, total, loading };
};

export const usePendingApprovals = (skip = 0, take = 10) => {
  const [approvals, setApprovals] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        const response = await approvalAPI.getPendingApprovals({ skip, take });
        setApprovals(response.data.data);
        setTotal(response.data.pagination.total);
      } catch (err) {
        console.error('Failed to fetch pending approvals', err);
      } finally {
        setLoading(false);
      }
    };

    fetchApprovals();
  }, [skip, take]);

  return { approvals, total, loading };
};
export const useGoalSheets = () => {
  return {
    goalSheets: [],
    loading: false,
    error: null
  };
};