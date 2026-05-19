import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { quarterlyAPI } from '../services/api';
import { Card, Button, Input, Select, LoadingSpinner, EmptyState } from '../components/common';
import Layout from '../components/Layout';
import { Save, MessageSquare } from 'lucide-react';
import { toast } from 'react-toastify';

const EmployeeCheckinsPage = () => {
  const { user } = useAuth();
  const [updates, setUpdates] = useState([]);
  const [cycle, setCycle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Get active cycle first
      const { goalAPI } = await import('../services/api');
      const cycleRes = await goalAPI.getActiveCycle();
      if (!cycleRes.data.data) {
        toast.error('No active cycle found');
        return;
      }

      setCycle(cycleRes.data.data);

      // Get quarterly updates for this cycle
      const updatesRes = await quarterlyAPI.getEmployeeUpdates(user.id, {
        cycleId: cycleRes.data.data.id,
      });
      setUpdates(Array.isArray(updatesRes.data.data) ? updatesRes.data.data : []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load check-in data');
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

  if (!cycle) {
    return (
      <Layout>
        <Card>
          <EmptyState
            title="No Active Cycle"
            description="There is no active check-in cycle at the moment. Please check back later."
          />
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="section-title">Quarterly Check-ins</h1>
          <p className="text-gray-600">{cycle.name}</p>
        </div>

        {/* Check-ins List */}
        {updates.length > 0 ? (
          <div className="space-y-4">
            {updates.map((update) => (
              <CheckinCard
                key={update.id}
                update={update}
                cycle={cycle}
                onSave={() => fetchData()}
              />
            ))}
          </div>
        ) : (
          <Card>
            <EmptyState
              title="No Goals for This Cycle"
              description="You don't have any goals to report on for this cycle."
            />
          </Card>
        )}
      </div>
    </Layout>
  );
};

const CheckinCard = ({ update, cycle, onSave }) => {
  const [expanded, setExpanded] = useState(false);
  const [achievement, setAchievement] = useState(update.achievement || '');
  const [status, setStatus] = useState(update.status || 'NOT_STARTED');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (achievement === '' && status === 'NOT_STARTED') {
      toast.error('Please enter achievement or update status');
      return;
    }

    try {
      setSaving(true);
      await quarterlyAPI.recordAchievement(update.goalId, cycle.id, {
        achievement: achievement ? parseFloat(achievement) : null,
        status,
      });
      toast.success('Check-in saved successfully');
      onSave?.();
    } catch (error) {
      toast.error('Failed to save check-in');
    } finally {
      setSaving(false);
    }
  };

  const progressPercent = achievement && update.goal?.target
    ? Math.min((achievement / update.goal.target) * 100, 100)
    : 0;

  return (
    <Card className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-sm text-gray-600">{update.goal?.thrustArea}</p>
          <h3 className="text-lg font-bold text-dark mt-1">{update.goal?.title}</h3>
          
          {/* Progress Bar */}
          {update.achievement !== null && (
            <div className="mt-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="font-semibold text-dark">{Math.round(progressPercent)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
        <span className={`badge ${status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : status === 'ON_TRACK' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
          {status}
        </span>
      </div>

      {expanded && (
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Achievement"
              type="number"
              placeholder={`Target: ${update.goal?.target} ${update.goal?.uomType}`}
              value={achievement}
              onChange={(e) => setAchievement(e.target.value)}
            />

            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={[
                { label: 'Not Started', value: 'NOT_STARTED' },
                { label: 'On Track', value: 'ON_TRACK' },
                { label: 'Completed', value: 'COMPLETED' },
              ]}
            />
          </div>

          {update.comments && update.comments.length > 0 && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-dark flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Comments
              </h4>
              <div className="mt-3 space-y-3">
                {update.comments.map((comment) => (
                  <div key={comment.id} className="text-sm">
                    <p className="font-medium text-dark">{comment.commentedBy.firstName} {comment.commentedBy.lastName}</p>
                    <p className="text-gray-600 mt-1">{comment.comment}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button
            variant="primary"
            loading={saving}
            onClick={handleSave}
          >
            <Save className="w-4 h-4" />
            Save Check-in
          </Button>
        </div>
      )}
    </Card>
  );
};

export default EmployeeCheckinsPage;
