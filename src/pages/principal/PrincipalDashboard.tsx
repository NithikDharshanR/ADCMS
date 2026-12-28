import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  FileText, 
  Clock, 
  RefreshCw,
  Search,
  Filter,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { requestService, Request } from '../../services/client/requestService.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';
import { Input } from '../../components/ui/Input.tsx';

const PrincipalDashboard: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const fetchRequests = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const data = await requestService.getAllRequests(); // This now returns all requests for Principal
      setRequests(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch clearance requests');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(() => fetchRequests(false), 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredRequests = requests.filter(req => 
    req && (
      req.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.studentEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.type?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (loading && requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Fetching clearance status..." />
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED_BY_HOD':
        return <Badge variant="success">Final Approved</Badge>;
      case 'APPROVED_PENDING_HOD':
        return <Badge variant="warning">Pending HOD</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">Rejected</Badge>;
      case 'PENDING':
      case 'IN_PROGRESS':
        return <Badge variant="info">In Progress</Badge>;
      default:
        return <Badge variant="neutral">{status?.replace(/_/g, ' ') || 'Unknown'}</Badge>;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Principal Dashboard</h1>
          <p className="text-gray-500 font-medium mt-1">Monitoring student clearance progress across all departments</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => fetchRequests()} className="rounded-xl">
            <RefreshCw className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="bg-gray-900 text-white border-none shadow-xl shadow-gray-200">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/10">
                <Clock className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Requests</p>
                <p className="text-3xl font-black mt-0.5">{requests.length}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card className="bg-white border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-green-50 text-green-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Final Approved</p>
                <p className="text-3xl font-black text-gray-900 mt-0.5">
                  {requests.filter(r => r.status === 'APPROVED_BY_HOD').length}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.3 }}>
          <Card className="bg-blue-600 text-white border-none shadow-xl shadow-blue-100">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/20">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-100 uppercase tracking-widest">In Progress</p>
                <p className="text-3xl font-black mt-0.5">
                  {requests.filter(r => r.status !== 'APPROVED_BY_HOD' && r.status !== 'REJECTED').length}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {error && (
        <Alert variant="danger" title="Error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Search */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex flex-col md:flex-row gap-4"
      >
        <div className="flex-1">
          <Input 
            placeholder="Search by student name, email, or request type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-5 h-5" />}
            className="bg-white border-gray-100 shadow-sm rounded-2xl"
          />
        </div>
      </motion.div>

      {/* Requests List */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="space-y-4"
      >
        {filteredRequests.length === 0 ? (
          <Card className="text-center py-16">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 tracking-tight">No Requests Found</h3>
            <p className="text-gray-500 font-medium mt-1">There are no student clearance requests to monitor.</p>
          </Card>
        ) : (
          filteredRequests.map((req, idx) => (
            <motion.div key={req.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.1 * idx }}>
            <Card 
              className="hover:border-blue-200 transition-all duration-300 group cursor-pointer"
              onClick={() => navigate(`/principal/requests/${req.id}`)}
            >
              <div className="flex flex-col lg:flex-row gap-6 items-center">
                <div className="flex-1 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0 group-hover:scale-110 transition-transform">
                    <span className="font-black text-lg">{req.studentName ? req.studentName[0] : '?'}</span>
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black text-gray-900 tracking-tight">{req.studentName}</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> {req.type}
                      </p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-gray-500 mt-2">{req.studentEmail}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Department</p>
                    <p className="text-sm font-black text-gray-900">{req.departmentName}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Current Status</p>
                    {getStatusBadge(req.status)}
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </Card>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Monitoring Info */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="p-8 rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100"
      >
        <div className="flex items-center gap-3 text-blue-700 mb-4">
          <ShieldCheck className="w-6 h-6" />
          <h3 className="text-xl font-black tracking-tight uppercase tracking-widest">Monitoring Protocol</h3>
        </div>
        <p className="text-blue-800 font-medium leading-relaxed">
          This dashboard provides a real-time overview of all student clearance requests. Final authorization is now handled by the respective Head of Departments (HOD). Once an HOD provides the final approval, the clearance certificate is automatically generated for the student.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default PrincipalDashboard;
