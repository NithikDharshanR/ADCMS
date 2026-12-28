import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  Upload, 
  FileText, 
  AlertCircle,
  Clock,
  RefreshCw,
  Search,
  Filter,
  ChevronRight
} from 'lucide-react';
import { approvalService } from '../../services/client/approvalService.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Table } from '../../components/ui/Table.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { toast } from 'sonner';

const FacultyDashboard: React.FC = () => {
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<number | null>(null);
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPending = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const data = await approvalService.getPendingApprovals();
      setPendingApprovals(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch pending approvals');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
    const interval = setInterval(() => fetchPending(false), 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (approvalId: number, status: 'APPROVED' | 'REJECTED') => {
    if (status === 'REJECTED' && !remarks[approvalId]) {
      setError('Remarks are required for rejection');
      return;
    }

    setSubmitting(approvalId);
    setError(null);
    try {
      await approvalService.actionApproval({
        approvalId: approvalId,
        status,
        remarks: remarks[approvalId]
      });
      fetchPending();
    } catch (err: any) {
      setError(err.message || 'Failed to update approval');
    } finally {
      setSubmitting(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      await approvalService.uploadExcel(file);
      fetchPending();
    } catch (err: any) {
      setError(err.message || 'Failed to upload Excel file');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const filteredApprovals = pendingApprovals.filter(app => 
    app && (
      app.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.studentEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.requestType?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (loading && pendingApprovals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Fetching pending clearances..." />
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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Faculty Dashboard</h1>
          <p className="text-gray-500 font-medium mt-1">Review and manage departmental clearances</p>
        </div>
        
        <div className="flex items-center gap-3">
          <label className="relative">
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileUpload}
              className="hidden"
              id="excel-upload"
              disabled={uploading}
            />
            <Button 
              variant="outline" 
              isLoading={uploading}
              leftIcon={<Upload className="w-5 h-5" />}
              onClick={() => document.getElementById('excel-upload')?.click()}
              className="bg-white"
            >
              Bulk Excel Upload
            </Button>
          </label>
          <Button variant="ghost" size="icon" onClick={() => fetchPending()} className="rounded-xl">
            <RefreshCw className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="bg-blue-600 text-white border-none shadow-xl shadow-blue-100">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/20">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-100 uppercase tracking-widest">Pending Clearances</p>
                <p className="text-3xl font-black mt-0.5">{pendingApprovals.length}</p>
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
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Ready for Review</p>
                <p className="text-3xl font-black text-gray-900 mt-0.5">{filteredApprovals.length}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.3 }}>
          <Card className="bg-gray-900 text-white border-none shadow-xl shadow-gray-200">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/10">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Current Session</p>
                <p className="text-lg font-black mt-0.5 truncate max-w-[150px]">
                  {pendingApprovals[0]?.sessionName || 'Active Session'}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {error && (
        <Alert variant="danger" title="Action Error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Search and Filters */}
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
        <Button variant="outline" leftIcon={<Filter className="w-5 h-5" />} className="bg-white border-gray-100 shadow-sm rounded-2xl">
          Filters
        </Button>
      </motion.div>

      {/* Pending List */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="space-y-4"
      >
        {filteredApprovals.length === 0 ? (
          <Card className="text-center py-16">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 tracking-tight">All Clear!</h3>
            <p className="text-gray-500 font-medium mt-1">No pending clearance requests found for your department.</p>
          </Card>
        ) : (
            filteredApprovals.map((app, idx) => (
              <motion.div
                key={app?.id || idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 * idx }}
              >
                <Card className="hover:border-blue-200 transition-all duration-300 group">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0 group-hover:scale-110 transition-transform">
                        <span className="font-black text-lg">{app?.studentName?.[0] || '?'}</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-lg font-black text-gray-900 tracking-tight">{app?.studentName}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" /> {app?.requestType}
                          </p>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> {app?.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'N/A'}
                          </p>
                          {app?.subject && (
                            <p className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-widest">
                              {app.subject}
                            </p>
                          )}
                        </div>
                        <p className="text-sm font-medium text-gray-500 mt-2">{app?.studentEmail}</p>
                      </div>
                    </div>

                  <div className="lg:w-1/2 flex flex-col sm:flex-row items-end gap-4">
                    <div className="flex-1 w-full">
                      <Input 
                        placeholder="Add remarks (required for rejection)..."
                        value={remarks[app.id] || ''}
                        onChange={(e) => setRemarks({ ...remarks, [app.id]: e.target.value })}
                        leftIcon={<MessageSquare className="w-4 h-4" />}
                        className="bg-gray-50 border-transparent focus:bg-white"
                      />
                    </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Button 
                      variant="danger" 
                      size="md"
                      isLoading={submitting === app.id}
                      onClick={() => handleAction(app.id, 'REJECTED')}
                      className="flex-1 sm:flex-none"
                    >
                      Reject
                    </Button>
                    <Button 
                      variant="success" 
                      size="md"
                      isLoading={submitting === app.id}
                      onClick={() => handleAction(app.id, 'APPROVED')}
                      className="flex-1 sm:flex-none"
                    >
                      Approve
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Excel Info */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-2xl shadow-blue-200 overflow-hidden relative"
      >
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-white/20">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-black tracking-tight">Bulk Processing</h3>
          </div>
          <p className="text-blue-100 font-medium max-w-2xl leading-relaxed">
            Download the template, fill in the clearance status for multiple students, and upload it back to process approvals in bulk. This is the fastest way to handle large batches of requests.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button
              variant="secondary"
              className="bg-white text-blue-700 hover:bg-blue-50"
              onClick={() => toast.info('Use clearance_template.xlsx in the ADCMS folder as your bulk upload template.')}
            >
              Download Template
            </Button>
            <Button
              variant="ghost"
              className="text-white hover:bg-white/10 border border-white/20"
              onClick={() => toast.info('Required columns: Roll_No, Status (APPROVED/REJECTED), and optional Remarks.')}
            >
              View Guide
            </Button>
          </div>
        </div>
        <Upload className="absolute -right-10 -bottom-10 w-64 h-64 text-white/5 rotate-12" />
      </motion.div>
    </motion.div>
  );
};

export default FacultyDashboard;
