import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MessageSquare, 
  User,
  ShieldCheck,
  RefreshCw,
  FileText,
  AlertCircle
} from 'lucide-react';
import { requestService, Request, Approval } from '../../services/client/requestService.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';
import { authService } from '../../services/client/authService.ts';
import { toast } from 'sonner';

const RequestDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<Request | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reapplying, setReapplying] = useState(false);
  const navigate = useNavigate();

  const fetchDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const result = await requestService.getRequestById(parseInt(id));
      setRequest(result);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch request details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleReapply = async () => {
    if (!id || !confirm('Are you sure you want to reapply?')) return;
    setReapplying(true);
    try {
      await requestService.reapply(parseInt(id));
      fetchDetails();
    } catch (err: any) {
      setError(err.message || 'Failed to reapply');
    } finally {
      setReapplying(false);
    }
  };

  const handleDownload = () => {
    if (!id) return;
    const token = authService.getToken();
    if (!token) {
      toast.error('Authentication token not found. Please login again.');
      return;
    }
    // Use access_token as a more standard query parameter name
    window.open(`/api/requests/${id}/declaration?access_token=${token}`, '_blank');
  };

  if (loading && !request) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Retrieving request details..." />
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert variant="danger" title="Error Loading Details">
          {error}
          <div className="mt-4 flex gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate(-1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Go Back
            </Button>
            <Button variant="primary" size="sm" onClick={fetchDetails} leftIcon={<RefreshCw className="w-4 h-4" />}>
              Retry
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  if (!request) return null;

  const approvals = request.approvals || [];

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'APPROVED':
      case 'APPROVED_BY_HOD':
        return <Badge variant="success" icon={<CheckCircle2 />}>Approved</Badge>;
      case 'REJECTED':
        return <Badge variant="danger" icon={<XCircle />}>Rejected</Badge>;
      case 'IN_PROGRESS':
      case 'APPROVED_PENDING_HOD':
        return <Badge variant="info" icon={<Clock />}>In Progress</Badge>;
      default:
        return <Badge variant="warning" icon={<AlertCircle />}>Pending</Badge>;
    }
  };

  const formatRoleName = (name: string) => {
    return name
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(-1)}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Request Details</h1>
            <p className="text-gray-500 font-medium mt-1">Reference ID: #{request.id}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {request.status === 'APPROVED_BY_HOD' && (
            <Button 
              variant="success" 
              leftIcon={<Download className="w-5 h-5" />}
              onClick={handleDownload}
              className="shadow-lg shadow-green-100"
            >
              Download Certificate
            </Button>
          )}
          {request.status === 'REJECTED' && (
            <Button 
              variant="primary" 
              isLoading={reapplying}
              leftIcon={<RefreshCw className="w-5 h-5" />}
              onClick={handleReapply}
              className="shadow-lg shadow-blue-100"
            >
              Reapply for Clearance
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 space-y-8"
        >
          <Card 
            title="Approval Timeline" 
            subtitle="Current status of departmental clearances"
          >
            <div className="relative space-y-8 before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
              {approvals.map((approval, idx) => (
                <motion.div key={approval.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.1 * idx }} className="relative pl-14 group">
                  <div className={`
                    absolute left-3 top-0 w-6 h-6 rounded-full border-4 border-white shadow-sm z-10 transition-all duration-300
                    ${approval.status === 'APPROVED' ? 'bg-green-500 scale-125' : 
                      approval.status === 'REJECTED' ? 'bg-red-500 scale-125' : 
                      'bg-gray-200'}
                  `} />
                  
                  <div className={`
                    p-5 rounded-2xl border transition-all duration-300
                    ${approval.status === 'APPROVED' ? 'bg-green-50/30 border-green-100' : 
                      approval.status === 'REJECTED' ? 'bg-red-50/30 border-red-100' : 
                      'bg-white border-gray-100 group-hover:border-gray-200'}
                  `}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${approval.status === 'APPROVED' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-black text-gray-900 tracking-tight">
                            {approval.role?.name ? formatRoleName(approval.role.name) : (approval.roleName ? formatRoleName(approval.roleName) : 'Authority')}
                          </h4>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            {approval.department?.name || 'Departmental Authority'}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(approval.status)}
                    </div>

                    {approval.status !== 'PENDING' && (
                      <div className="space-y-4 pt-4 border-t border-gray-100/50">
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Action By</p>
                            <p className="font-bold text-gray-700">
                              {approval.user ? `${approval.user.firstName} ${approval.user.lastName}` : 
                               (approval.approverFirstName ? `${approval.approverFirstName} ${approval.approverLastName}` : 'System')}
                            </p>
                          </div>
                        </div>
                        
                        {approval.remarks && (
                          <div className="bg-white/50 p-4 rounded-xl border border-gray-100 flex gap-3">
                            <MessageSquare className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Remarks</p>
                              <p className="text-sm font-medium text-gray-600 italic">"{approval.remarks}"</p>
                            </div>
                          </div>
                        )}
                        
                        {approval.actionedAt && (
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                            {new Date(approval.actionedAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Sidebar Info */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-8"
        >
          <Card title="Request Summary">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Type</p>
                  <p className="text-lg font-black text-gray-900">{request.type}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</p>
                  <div className="mt-1">{getStatusBadge(request.status)}</div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Academic Session</p>
                <p className="text-sm font-bold text-gray-700">{request.session?.name || 'N/A'}</p>
              </div>

              <div className="pt-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Submission Date</p>
                <p className="text-sm font-bold text-gray-700">
                  {new Date(request.createdAt).toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </Card>

          <div className="p-6 rounded-2xl bg-gray-900 text-white shadow-xl shadow-gray-200">
            <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              Security Info
            </h3>
            <p className="text-xs font-medium text-gray-400 leading-relaxed mb-4">
              This request is digitally signed and tracked. Any unauthorized modification is strictly prohibited.
            </p>
            <div className="p-3 bg-gray-800 rounded-xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Verified System Record</span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default RequestDetails;
