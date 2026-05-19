import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDashboard, useCycle } from '../hooks/useData';
import { Card, LoadingSpinner, EmptyState, Button } from '../components/common';
import Layout from '../components/Layout';
import {
  BarChart3, Target, CheckCircle2, AlertCircle,
  TrendingUp, FileText
} from 'lucide-react';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { dashboard, loading } = useDashboard('employee');
  const { cycle } = useCycle();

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
        <div className="flex justify-between items-start">
          <div>
            <h1 className="section-title">Welcome back, {user?.firstName}!</h1>
            <p className="text-gray-600">Department: {user?.department || 'Not specified'}</p>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/employee/goals')}
          >
            <Target className="w-4 h-4" />
            My Goals
          </Button>
        </div>

        {/* Stats Cards */}
        {dashboard?.stats && (
          <div className="grid-auto">
            {/* Total Goals */}
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Total Goals</p>
                  <p className="text-3xl font-bold text-dark">{dashboard.stats.totalGoals}</p>
                </div>
                <Target className="w-8 h-8 text-blue-600 opacity-20" />
              </div>
            </Card>

            {/* Completed Goals */}
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Completed</p>
                  <p className="text-3xl font-bold text-emerald-600">{dashboard.stats.completedGoals}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-600 opacity-20" />
              </div>
            </Card>

            {/* On Track */}
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">On Track</p>
                  <p className="text-3xl font-bold text-blue-600">{dashboard.stats.onTrackGoals}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600 opacity-20" />
              </div>
            </Card>

            {/* Not Started */}
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Not Started</p>
                  <p className="text-3xl font-bold text-amber-600">{dashboard.stats.notStartedGoals}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-amber-600 opacity-20" />
              </div>
            </Card>

            {/* Approved Goal Sheets */}
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Approved Sheets</p>
                  <p className="text-3xl font-bold text-purple-600">{dashboard.stats.approvedGoalSheets}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-600 opacity-20" />
              </div>
            </Card>

            {/* Draft Goal Sheets */}
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Draft Sheets</p>
                  <p className="text-3xl font-bold text-gray-600">{dashboard.stats.draftGoalSheets}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-gray-600 opacity-20" />
              </div>
            </Card>
          </div>
        )}

        {/* Active Cycle Info */}
        {cycle && (
          <Card className="bg-blue-50 border-2 border-blue-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-blue-700 font-semibold">Active Cycle</p>
                <h3 className="text-xl font-bold text-blue-900 mt-1">{cycle.name}</h3>
                <p className="text-sm text-blue-700 mt-2">
                  {new Date(cycle.startDate).toLocaleDateString()} - {new Date(cycle.endDate).toLocaleDateString()}
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate('/employee/check-ins')}
              >
                <CheckCircle2 className="w-4 h-4" />
                Record Achievement
              </Button>
            </div>
          </Card>
        )}

        {/* Recent Goal Sheets */}
        {dashboard?.recentGoalSheets && dashboard.recentGoalSheets.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-dark mb-4">Recent Goal Sheets</h2>
            <div className="space-y-3">
              {dashboard.recentGoalSheets.map((sheet) => (
                <Card key={sheet.id} className="cursor-pointer hover:shadow-lg" onClick={() => navigate(`/employee/goals/${sheet.id}`)}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-gray-600">{sheet.cycle.name}</p>
                      <p className="font-semibold text-dark mt-1">{sheet.goals.length} Goals</p>
                      <p className="text-sm text-gray-600 mt-1">Weightage: {sheet.totalWeightage}%</p>
                    </div>
                    <span className={`badge ${sheet.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'}`}>
                      {sheet.status}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <Card>
          <h3 className="text-lg font-bold text-dark mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="w-full justify-center"
              onClick={() => navigate('/employee/goals')}
            >
              Create New Goals
            </Button>
            <Button
              variant="outline"
              className="w-full justify-center"
              onClick={() => navigate('/employee/check-ins')}
            >
              Submit Check-in
            </Button>
            <Button
              variant="outline"
              className="w-full justify-center"
              onClick={() => navigate('/reports')}
            >
              View Reports
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default EmployeeDashboard;
