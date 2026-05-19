import { useEffect, useState } from 'react';
import { usePendingApprovals } from '../hooks/useData';
import { approvalAPI } from '../services/api';
import { Card, Button, TextArea, LoadingSpinner, EmptyState } from '../components/common';
import Layout from '../components/Layout';
import { Check, X, MessageSquare } from 'lucide-react';
import { toast } from 'react-toastify';

const ApprovalPage = () => {
  const [skip, setSkip] = useState(0);
  const [take] = useState(10);
  const { approvals, total, loading } = usePendingApprovals(skip, take);
  const [expandedId, setExpandedId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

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
          <h1 className="section-title">Goal Approvals</h1>
          <p className="text-gray-600">Review and approve pending goal sheets</p>
        </div>

        {/* Count */}
        <Card>
          <p className="text-sm text-gray-600">Pending Approvals</p>
          <p className="text-3xl font-bold text-blue-600">{total}</p>
        </Card>

        {/* Approvals List */}
        {approvals.length > 0 ? (
          <div className="space-y-4">
            {approvals.map((approval) => (
              <ApprovalCard
                key={approval.id}
                approval={approval}
                expanded={expandedId === approval.id}
                onToggle={() => setExpandedId(expandedId === approval.id ? null : approval.id)}
                onProcessing={setProcessingId}
                isProcessing={processingId === approval.id}
              />
            ))}
          </div>
        ) : (
          <Card>
            <EmptyState
              title="No Pending Approvals"
              description="All goal sheets have been reviewed."
            />
          </Card>
        )}
      </div>
    </Layout>
  );
};

const ApprovalCard = ({ approval, expanded, onToggle, onProcessing, isProcessing }) => {
  const [showApprove, setShowApprove] = useState(false);
  const [approveComments, setApproveComments] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [rejectComments, setRejectComments] = useState('');

  const handleApprove = async () => {
    try {
      onProcessing(true);
      await approvalAPI.approveGoal(approval.goalId, {
        comments: approveComments,
      });
      toast.success('Goal approved successfully');
      window.location.reload();
    } catch (error) {
      toast.error('Failed to approve goal');
    } finally {
      onProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectComments.trim()) {
      toast.error('Please provide feedback for rejection');
      return;
    }

    try {
      onProcessing(true);
      await approvalAPI.rejectGoal(approval.goalId, {
        comments: rejectComments,
      });
      toast.success('Goal rejected successfully');
      window.location.reload();
    } catch (error) {
      toast.error('Failed to reject goal');
    } finally {
      onProcessing(false);
    }
  };

  return (
    <Card className="cursor-pointer" onClick={() => onToggle()}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-sm text-gray-600">
            {approval.goalSheet?.user?.firstName} {approval.goalSheet?.user?.lastName}
          </p>
          <h3 className="text-lg font-bold text-dark mt-1">{approval.goal?.title}</h3>
          <p className="text-sm text-gray-600 mt-2">Target: {approval.goal?.target} {approval.goal?.uomType}</p>
          <p className="text-sm text-gray-600">Weightage: {approval.goal?.weightage}%</p>
        </div>
        <span className="badge bg-amber-100 text-amber-800">Pending</span>
      </div>

      {expanded && (
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
          {approval.goal?.description && (
            <div>
              <h4 className="font-semibold text-dark text-sm mb-2">Description</h4>
              <p className="text-gray-600 text-sm">{approval.goal.description}</p>
            </div>
          )}

          {expanded && !showApprove && !showReject ? (
            <div className="flex gap-2">
              <Button
                variant="primary"
                loading={isProcessing}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowApprove(true);
                }}
              >
                <Check className="w-4 h-4" />
                Approve
              </Button>
              <Button
                variant="danger"
                loading={isProcessing}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReject(true);
                }}
              >
                <X className="w-4 h-4" />
                Reject
              </Button>
            </div>
          ) : null}

          {showApprove && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
              <TextArea
                label="Approval Comments (Optional)"
                placeholder="Add any feedback..."
                value={approveComments}
                onChange={(e) => setApproveComments(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  loading={isProcessing}
                  onClick={handleApprove}
                >
                  <Check className="w-4 h-4" />
                  Confirm Approval
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowApprove(false);
                    setApproveComments('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {showReject && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
              <TextArea
                label="Rejection Feedback (Required)"
                placeholder="Please provide constructive feedback..."
                value={rejectComments}
                onChange={(e) => setRejectComments(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="danger"
                  loading={isProcessing}
                  onClick={handleReject}
                >
                  <X className="w-4 h-4" />
                  Confirm Rejection
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowReject(false);
                    setRejectComments('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default ApprovalPage;
