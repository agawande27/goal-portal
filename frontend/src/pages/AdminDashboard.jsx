import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { Card, Button, LoadingSpinner } from '../components/common';
import Layout from '../components/Layout';
import { BarChart3, Users, Clock, FileText } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      const res = await adminAPI.getDashboardOverview();
      setOverview(res.data.data);
    } catch (error) {
      console.error('Failed to fetch overview:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="text-gray-600">System overview and management</p>
        </div>

        {/* Stats Cards */}
        {overview && (
          <div className="grid-auto">
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Total Users</p>
                  <p className="text-3xl font-bold text-dark">{overview.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600 opacity-20" />
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Active Cycles</p>
                  <p className="text-3xl font-bold text-dark">{overview.activeCycles}</p>
                </div>
                <Clock className="w-8 h-8 text-green-600 opacity-20" />
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Completion Rate</p>
                  <p className="text-3xl font-bold text-emerald-600">{overview.completionRate}%</p>
                </div>
                <BarChart3 className="w-8 h-8 text-emerald-600 opacity-20" />
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Goal Sheets</p>
                  <p className="text-3xl font-bold text-dark">{overview.totalGoalSheets}</p>
                  <p className="text-xs text-gray-600 mt-1">{overview.completedGoalSheets} completed</p>
                </div>
                <FileText className="w-8 h-8 text-blue-600 opacity-20" />
              </div>
            </Card>
          </div>
        )}

        {/* Management Actions */}
        <div>
          <h2 className="text-xl font-bold text-dark mb-4">Management</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={() => navigate('/admin/cycles')}
            >
              <div className="text-left">
                <p className="font-semibold">Manage Cycles</p>
                <p className="text-xs text-gray-600">Create & activate cycles</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={() => navigate('/admin/users')}
            >
              <div className="text-left">
                <p className="font-semibold">Users</p>
                <p className="text-xs text-gray-600">Create & manage users</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={() => navigate('/admin/audit-logs')}
            >
              <div className="text-left">
                <p className="font-semibold">Audit Logs</p>
                <p className="text-xs text-gray-600">View system activity</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={() => navigate('/admin/reports')}
            >
              <div className="text-left">
                <p className="font-semibold">Reports</p>
                <p className="text-xs text-gray-600">Generate reports</p>
              </div>
            </Button>
          </div>
        </div>

        {/* Recent Activity */}
        {overview?.recentActivity && (
          <Card>
            <h3 className="text-lg font-bold text-dark mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {overview.recentActivity.map((log, idx) => (
                <div key={idx} className="flex justify-between items-start pb-3 border-b border-gray-200 last:border-b-0">
                  <div>
                    <p className="font-semibold text-dark text-sm">{log.user.firstName} {log.user.lastName}</p>
                    <p className="text-xs text-gray-600 mt-1">{log.actionType}</p>
                  </div>
                  <p className="text-xs text-gray-500">{new Date(log.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;
