import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Plus, 
  FileText, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { requestService, Request } from '../../services/client/requestService.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Table } from '../../components/ui/Table.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';

const StudentDashboard: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchRequests = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const data = await requestService.getRequests();
      setRequests(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch requests');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(() => fetchRequests(false), 10000);
    return () => clearInterval(interval);
  }, []);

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

  const stats = [
    { 
      label: 'Total Requests', 
      value: requests.length, 
      icon: FileText, 
      color: 'bg-blue-50 text-blue-600' 
    },
    { 
      label: 'Approved', 
      value: requests.filter(r => r && (r.status === 'APPROVED' || r.status === 'APPROVED_BY_HOD')).length, 
      icon: CheckCircle2, 
      color: 'bg-green-50 text-green-600' 
    },
    { 
      label: 'Pending', 
      value: requests.filter(r => r && ['PENDING', 'IN_PROGRESS', 'APPROVED_PENDING_HOD'].includes(r.status)).length, 
      icon: Clock, 
      color: 'bg-yellow-50 text-yellow-600' 
    },
    { 
      label: 'Rejected', 
      value: requests.filter(r => r && r.status === 'REJECTED').length, 
      icon: XCircle, 
      color: 'bg-red-50 text-red-600' 
    },
  ];

  if (loading && requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Student Dashboard</h1>
          <p className="text-gray-500 font-medium mt-1">Track and manage your clearance requests</p>
        </div>
        <Button 
          variant="primary" 
          size="lg"
          leftIcon={<Plus className="w-5 h-5" />}
          onClick={() => navigate('/student/new-request')}
          className="shadow-lg shadow-blue-200"
        >
          New Clearance Request
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: idx * 0.1 }}
          >
            <Card className="hover:scale-[1.02] transition-transform duration-300 h-full">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl flex-shrink-0 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{stat.label}</p>
                  <p className="text-2xl font-black text-gray-900 mt-0.5">{stat.value}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {error && (
        <Alert variant="danger" title="Error" onClose={() => setError(null)}>
          {error}
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={() => fetchRequests()} leftIcon={<RefreshCw className="w-3 h-3" />}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Requests Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card 
          title="Recent Requests" 
          subtitle="List of your submitted clearance applications"
          headerAction={
            <Button variant="ghost" size="sm" onClick={() => fetchRequests()} leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}>
              Refresh
            </Button>
          }
        >
          <Table<Request>
            data={requests}
            isLoading={loading}
            emptyMessage="No requests found"
            onRowClick={(req: Request) => navigate(`/student/requests/${req.id}`)}
            columns={[
              { 
                header: 'Type', 
                accessor: (req: Request) => (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-gray-400" />
                    </div>
                    <span className="font-bold text-gray-900">{req.type}</span>
                  </div>
                )
              },
              { 
                header: 'Academic Session', 
                accessor: (req: Request) => req.session?.name || 'N/A',
                className: 'font-medium text-gray-600'
              },
              { 
                header: 'Submitted On', 
                accessor: (req: Request) => new Date(req.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                }),
                className: 'text-gray-500'
              },
              { 
                header: 'Status', 
                accessor: (req: Request) => getStatusBadge(req.status) 
              },
              {
                header: '',
                accessor: () => <ChevronRight className="w-5 h-5 text-gray-300" />,
                align: 'right'
              }
            ]}
          />
        </Card>
      </motion.div>

      {/* Info Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <Card className="bg-blue-600 text-white border-none shadow-xl shadow-blue-100">
          <h3 className="text-xl font-black mb-2">Need Help?</h3>
          <p className="text-blue-100 text-sm font-medium leading-relaxed">
            If you encounter any issues with your clearance process, please contact your department coordinator or visit the administration office.
          </p>
          <Button variant="secondary" className="mt-6 bg-white text-blue-600 hover:bg-blue-50">
            Contact Support
          </Button>
        </Card>
        
        <Card className="bg-gray-900 text-white border-none shadow-xl shadow-gray-200">
          <h3 className="text-xl font-black mb-2">Clearance Process</h3>
          <p className="text-gray-400 text-sm font-medium leading-relaxed">
            Your request will go through multiple levels of approval including Department, Library, Accounts, and finally the HOD.
          </p>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
              <div className="w-1/3 h-full bg-blue-500"></div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Step 1 of 3</span>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default StudentDashboard;
