import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { goalAPI } from '../services/api';
import { Card, Button, Input, TextArea, Select, LoadingSpinner, Alert } from '../components/common';
import Layout from '../components/Layout';
import { Plus, Trash2, Save } from 'lucide-react';
import { toast } from 'react-toastify';

const EmployeeGoalsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { sheetId } = useParams();

  const [goalSheet, setGoalSheet] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeCycle, setActiveCycle] = useState(null);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    thrustArea: '',
    title: '',
    description: '',
    uomType: 'NUMERIC',
    target: '',
    weightage: '',
  });
  const [errors, setErrors] = useState({});

  // Fetch initial data
  useEffect(() => {
    fetchData();
  }, [sheetId]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Get active cycle
      const cycleRes = await goalAPI.getActiveCycle();
      setActiveCycle(cycleRes.data.data);

      if (sheetId) {
        // Get existing goal sheet
        const sheetRes = await goalAPI.getGoalSheet(sheetId);
        setGoalSheet(sheetRes.data.data);
        setGoals(sheetRes.data.data.goals || []);
      } else {
        // Create new goal sheet if cycle exists
        if (cycleRes.data.data?.id) {
          const newSheetRes = await goalAPI.createGoalSheet({
            cycleId: cycleRes.data.data.id,
          });
          setGoalSheet(newSheetRes.data.data);
          navigate(`/employee/goals/${newSheetRes.data.data.id}`);
        }
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load goal data');
    } finally {
      setLoading(false);
    }
  };

  const validateGoal = () => {
    const err = {};

    if (!newGoal.thrustArea.trim()) err.thrustArea = 'Thrust area is required';
    if (!newGoal.title.trim()) err.title = 'Title is required';
    if (!newGoal.target || newGoal.target <= 0) err.target = 'Target must be greater than 0';
    if (!newGoal.weightage || newGoal.weightage < 10 || newGoal.weightage > 100) {
      err.weightage = 'Weightage must be between 10% and 100%';
    }

    const totalWeightage = goals.reduce((sum, g) => sum + parseFloat(g.weightage || 0), 0) + parseFloat(newGoal.weightage || 0);
    if (totalWeightage > 100) {
      err.weightage = `Total weightage would be ${totalWeightage}% (max 100%)`;
    }

    return err;
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    const err = validateGoal();

    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }

    try {
      setSaving(true);
      const res = await goalAPI.addGoal(goalSheet.id, newGoal);
      setGoals([...goals, res.data.data]);
      setNewGoal({
        thrustArea: '',
        title: '',
        description: '',
        uomType: 'NUMERIC',
        target: '',
        weightage: '',
      });
      setShowAddGoal(false);
      setErrors({});
      toast.success('Goal added successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add goal');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;

    try {
      await goalAPI.deleteGoal(goalId);
      setGoals(goals.filter((g) => g.id !== goalId));
      toast.success('Goal deleted successfully');
    } catch (error) {
      toast.error('Failed to delete goal');
    }
  };

  const handleSubmitGoalSheet = async () => {
    if (goals.length === 0) {
      toast.error('Add at least one goal before submitting');
      return;
    }

    const totalWeightage = goals.reduce((sum, g) => sum + g.weightage, 0);
    if (totalWeightage !== 100) {
      toast.error(`Total weightage must be exactly 100% (currently ${totalWeightage}%)`);
      return;
    }

    try {
      setSaving(true);
      await goalAPI.submitGoalSheet(goalSheet.id);
      toast.success('Goal sheet submitted for approval');
      setTimeout(() => navigate('/employee/dashboard'), 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit goal sheet');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  const totalWeightage = goals.reduce((sum, g) => sum + g.weightage, 0);
  const canSubmit = goals.length > 0 && totalWeightage === 100;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="section-title">My Goals</h1>
            {activeCycle && <p className="text-gray-600">{activeCycle.name}</p>}
          </div>
          {goalSheet?.status === 'DRAFT' && (
            <Button
              variant="primary"
              onClick={() => setShowAddGoal(true)}
            >
              <Plus className="w-4 h-4" />
              Add Goal
            </Button>
          )}
        </div>

        {/* Status Info */}
        {goalSheet && (
          <Alert
            type={
              goalSheet.status === 'APPROVED' ? 'success' :
              goalSheet.status === 'REJECTED' ? 'error' :
              goalSheet.status === 'REWORK_REQUESTED' ? 'warning' :
              'info'
            }
            title={`Status: ${goalSheet.status}`}
            message={
              goalSheet.status === 'APPROVED' ? 'Your goals have been approved and locked.' :
              goalSheet.status === 'REJECTED' ? 'Your goals were rejected. Please review feedback.' :
              goalSheet.status === 'REWORK_REQUESTED' ? 'Please rework your goals as requested.' :
              'Your goals are in draft mode. Add goals and submit for approval.'
            }
          />
        )}

        {/* Weightage Summary */}
        <Card>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-600 text-sm">Total Weightage</p>
              <p className={`text-3xl font-bold ${totalWeightage === 100 ? 'text-emerald-600' : totalWeightage > 100 ? 'text-red-600' : 'text-amber-600'}`}>
                {totalWeightage}%
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Goals Added</p>
              <p className="text-3xl font-bold text-blue-600">{goals.length}/8</p>
            </div>
            {goalSheet?.status === 'DRAFT' && (
              <Button
                variant="primary"
                disabled={!canSubmit}
                loading={saving}
                onClick={handleSubmitGoalSheet}
              >
                <Save className="w-4 h-4" />
                Submit for Approval
              </Button>
            )}
          </div>
        </Card>

        {/* Add Goal Form */}
        {showAddGoal && goalSheet?.status === 'DRAFT' && (
          <Card className="bg-blue-50 border-2 border-blue-200">
            <h3 className="text-lg font-bold text-dark mb-4">Add New Goal</h3>
            <form onSubmit={handleAddGoal} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Thrust Area"
                  placeholder="e.g., Development, Testing"
                  value={newGoal.thrustArea}
                  onChange={(e) => {
                    setNewGoal({ ...newGoal, thrustArea: e.target.value });
                    setErrors({ ...errors, thrustArea: '' });
                  }}
                  error={errors.thrustArea}
                />

                <Select
                  label="UoM Type"
                  value={newGoal.uomType}
                  onChange={(e) => setNewGoal({ ...newGoal, uomType: e.target.value })}
                  options={[
                    { label: 'Numeric', value: 'NUMERIC' },
                    { label: 'Percentage', value: 'PERCENTAGE' },
                    { label: 'Timeline', value: 'TIMELINE' },
                    { label: 'Zero-based', value: 'ZERO_BASED' },
                  ]}
                />
              </div>

              <Input
                label="Goal Title"
                placeholder="What is the goal?"
                value={newGoal.title}
                onChange={(e) => {
                  setNewGoal({ ...newGoal, title: e.target.value });
                  setErrors({ ...errors, title: '' });
                }}
                error={errors.title}
              />

              <TextArea
                label="Description"
                placeholder="Describe the goal in detail..."
                value={newGoal.description}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Target"
                  type="number"
                  placeholder="Expected achievement"
                  value={newGoal.target}
                  onChange={(e) => {
                    setNewGoal({ ...newGoal, target: parseFloat(e.target.value) || '' });
                    setErrors({ ...errors, target: '' });
                  }}
                  error={errors.target}
                />

                <Input
                  label="Weightage (%)"
                  type="number"
                  min="10"
                  max="100"
                  placeholder="Goal importance (10-100%)"
                  value={newGoal.weightage}
                  onChange={(e) => {
                    setNewGoal({ ...newGoal, weightage: parseFloat(e.target.value) || '' });
                    setErrors({ ...errors, weightage: '' });
                  }}
                  error={errors.weightage}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" variant="primary" loading={saving}>
                  Add Goal
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddGoal(false);
                    setErrors({});
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Goals List */}
        <div className="space-y-3">
          {goals.map((goal) => (
            <Card key={goal.id}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">{goal.thrustArea}</p>
                      <h3 className="text-lg font-bold text-dark mt-1">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-sm text-gray-600 mt-2">{goal.description}</p>
                      )}
                      <div className="flex gap-4 mt-3 text-sm">
                        <span className="text-gray-600">
                          Target: <strong>{goal.target}</strong> {goal.uomType}
                        </span>
                        <span className="text-gray-600">
                          Weightage: <strong>{goal.weightage}%</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                {goalSheet?.status === 'DRAFT' && (
                  <button
                    className="text-red-600 hover:text-red-800 ml-4"
                    onClick={() => handleDeleteGoal(goal.id)}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>

        {goals.length === 0 && !showAddGoal && (
          <Card className="text-center py-12">
            <p className="text-gray-600">No goals added yet.</p>
            {goalSheet?.status === 'DRAFT' && (
              <Button
                variant="primary"
                className="mt-4"
                onClick={() => setShowAddGoal(true)}
              >
                <Plus className="w-4 h-4" />
                Add Your First Goal
              </Button>
            )}
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default EmployeeGoalsPage;
