import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard, useGoalSheets } from '../hooks/useData';
import { Card, LoadingSpinner, Button } from '../components/common';
import Layout from '../components/Layout';
import { Users, Target, CheckCircle2 } from 'lucide-react';

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { dashboard, loading } = useDashboard('manager');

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
          <h1 className="section-title">Team Dashboard</h1>
          <p className="text-gray-600">Monitor your team's goals and progress</p>
        </div>

        {/* Stats Cards */}
        {dashboard?.stats && (
          <div className="grid-auto">
            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Team Members</p>
                  <p className="text-3xl font-bold text-dark">{dashboard.stats.totalEmployees}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600 opacity-20" />
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Team Goals</p>
                  <p className="text-3xl font-bold text-dark">{dashboard.stats.teamGoals}</p>
                </div>
                <Target className="w-8 h-8 text-blue-600 opacity-20" />
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Approved</p>
                  <p className="text-3xl font-bold text-emerald-600">{dashboard.stats.goalsApprovedCount}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-600 opacity-20" />
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">Pending Approval</p>
                  <p className="text-3xl font-bold text-amber-600">{dashboard.stats.goalsPendingApprovalCount}</p>
                </div>
                <Target className="w-8 h-8 text-amber-600 opacity-20" />
              </div>
            </Card>
          </div>
        )}

        {/* Team Members */}
        {dashboard?.employees && (
          <div>
            <h2 className="text-xl font-bold text-dark mb-4">Team Members ({dashboard.employees.length})</h2>
            <div className="space-y-3">
              {dashboard.employees.map((employee) => (
                <Card
                  key={employee.id}
                  className="cursor-pointer hover:shadow-lg"
                  onClick={() => navigate(`/manager/team/${employee.id}`)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-dark">{employee.firstName} {employee.lastName}</h3>
                      <p className="text-sm text-gray-600">{employee.email}</p>
                      <p className="text-sm text-gray-600 mt-1">Department: {employee.department || 'Not specified'}</p>
                    </div>
                    <Button variant="outline" size="sm">
                      View Goals
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <Card>
          <h3 className="text-lg font-bold text-dark mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="w-full justify-center"
              onClick={() => navigate('/manager/approvals')}
            >
              Review Pending Approvals
            </Button>
            <Button
              variant="outline"
              className="w-full justify-center"
              onClick={() => navigate('/manager/team')}
            >
              View Team Goals
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default ManagerDashboard;
