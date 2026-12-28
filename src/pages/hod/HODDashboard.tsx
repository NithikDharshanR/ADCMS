import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Calendar, 
  UserPlus, 
  Users, 
  CheckSquare, 
  Plus, 
  RefreshCw, 
  ChevronRight,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Filter,
  Search,
  ShieldCheck
} from 'lucide-react';
import { sessionService, Session } from '../../services/client/sessionService.ts';
import { approvalService } from '../../services/client/approvalService.ts';
import { userService } from '../../services/client/userService.ts';
import { requestService } from '../../services/client/requestService.ts';
import { authService } from '../../services/client/authService.ts';
import { useAuthStore } from '../../store/authStore.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Table } from '../../components/ui/Table.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { toast } from 'sonner';

const HODDashboard: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [allRequests, setAllRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<number | null>(null);
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;
  let activeTab = 'approvals';
  if (currentPath.includes('sessions')) activeTab = 'sessions';
  if (currentPath.includes('monitor')) activeTab = 'monitor';

  const [users, setUsers] = useState<any[]>([]);
  const [managingSession, setManagingSession] = useState<number | null>(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [uploadingExcel, setUploadingExcel] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [facultyAssignments, setFacultyAssignments] = useState<{ [userId: number]: string }>({});

  const { user: currentUser } = useAuthStore();
  const hodDeptId = currentUser?.departmentId;

  const totalStudents = hodDeptId ? users.filter(u => u && u.role === 'STUDENT' && u.departmentId === hodDeptId).length : 0;

  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const [sessionsData, approvalsData, usersData, allRequestsData] = await Promise.all([
        sessionService.getSessions(),
        approvalService.getPendingApprovals(),
        userService.getUsers(),
        requestService.getAllRequests()
      ]);
      setSessions(sessionsData);
      setPendingApprovals(approvalsData);
      setAllRequests(allRequestsData);
      
      // Flatten user data for easier access
      const flattenedUsers = usersData.map((u: any) => {
        const role = u.roleAssignments?.[0]?.role?.name || (u.students?.length > 0 ? 'STUDENT' : 'UNKNOWN');
        const departmentId = u.roleAssignments?.[0]?.departmentId || u.students?.[0]?.departmentId;
        return {
          ...u,
          role,
          departmentId
        };
      });
      setUsers(flattenedUsers);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(false), 10000); // Refresh every 10 seconds without loading spinner
    return () => clearInterval(interval);
  }, []);

  const openManageModal = (session: Session) => {
    setSelectedSession(session);
    const faculty = users.filter(u => u.role === 'FACULTY' && u.departmentId === hodDeptId);
    const initialAssignments: { [key: number]: string } = {};
    faculty.forEach(f => {
      initialAssignments[f.id] = '';
    });
    setFacultyAssignments(initialAssignments);
    setIsManageModalOpen(true);
  };

  const handleEnrollAndAssign = async () => {
    if (!selectedSession) return;
    setManagingSession(selectedSession.id);
    setError(null);
    try {
      if (!hodDeptId) throw new Error('HOD department not found');

      const assignments = Object.entries(facultyAssignments)
        .filter(([_, subject]) => (subject as string).trim() !== '')
        .map(([userId, subject]) => ({
          userId: Number(userId),
          roleName: 'FACULTY',
          departmentId: hodDeptId,
          subject: subject as string
        }));
      
      if (assignments.length > 0) {
        await sessionService.assignRoles(selectedSession.id, assignments);
      }

      const students = users.filter(u => u.role === 'STUDENT' && u.departmentId === hodDeptId);
      const studentLoginIds = students.map(s => s.email);
      if (studentLoginIds.length > 0) {
        const result = await sessionService.enrollStudents(selectedSession.id, studentLoginIds);
        toast.success(`Enrollment complete: ${result.success} requests generated successfully`);
        if (result.failed > 0) {
          toast.error(`${result.failed} enrollments failed. See errors in console.`);
        }
      } else {
        toast.warning('No students found in your department to enroll. Please ensure students are registered in your department first.');
      }
      
      setIsManageModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to manage session');
    } finally {
      setManagingSession(null);
    }
  };

  const handleExcelUpload = async () => {
    if (!excelFile) return;
    setUploadingExcel(true);
    setError(null);
    try {
      const result = await sessionService.uploadHODExcel(excelFile);
      if (result.errors && result.errors.length > 0) {
        toast.error(`Processed with ${result.failed} errors. Check console for details.`);
        console.error('Excel processing errors:', result.errors);
      } else {
        toast.success(`Successfully processed ${result.success} enrollments`);
      }
      setIsExcelModalOpen(false);
      setExcelFile(null);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to upload Excel file');
    } finally {
      setUploadingExcel(false);
    }
  };

  const handleAction = async (approvalId: number, status: 'APPROVED' | 'REJECTED') => {
    if (status === 'REJECTED' && !remarks[approvalId]) {
      setError('Remarks are required for rejection');
      return;
    }

    setSubmitting(approvalId);
    setError(null);
    try {
      await approvalService.actionApproval({
        approvalId,
        status,
        remarks: remarks[approvalId]
      });
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to update approval');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading && sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Loading HOD dashboard..." />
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
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">HOD Dashboard</h1>
          <p className="text-gray-500 font-medium mt-1">Manage departmental sessions and final clearances</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            leftIcon={<FileText className="w-5 h-5" />} 
            className="bg-white border-blue-200 text-blue-600 hover:bg-blue-50"
            onClick={() => setIsExcelModalOpen(true)}
          >
            Bulk Upload (Excel)
          </Button>
          <Button variant="outline" leftIcon={<Plus className="w-5 h-5" />} className="bg-white">
            New Session
          </Button>
          <Button variant="ghost" size="icon" onClick={() => fetchData()} className="rounded-xl">
            <RefreshCw className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card 
            className="bg-blue-600 text-white border-none shadow-xl shadow-blue-100 cursor-pointer hover:scale-[1.02] transition-transform"
            onClick={() => navigate('/hod/approvals')}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/20">
                <CheckSquare className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-100 uppercase tracking-widest">Pending Approvals</p>
                <p className="text-3xl font-black mt-0.5">{pendingApprovals.length}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card 
            className="bg-white border-gray-100 cursor-pointer hover:scale-[1.02] transition-transform"
            onClick={() => navigate('/hod/sessions')}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-green-50 text-green-600">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Sessions</p>
                <p className="text-3xl font-black text-gray-900 mt-0.5">{sessions.filter(s => s.isActive).length}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.3 }}>
          <Card className="bg-gray-900 text-white border-none shadow-xl shadow-gray-200">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/10">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Students</p>
                <p className="text-3xl font-black mt-0.5">{totalStudents}</p>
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

      {/* Tabs */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex items-center gap-2 p-1 bg-gray-100 rounded-2xl w-fit"
      >
        <button
          onClick={() => navigate('/hod/approvals')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === 'approvals' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Pending Approvals
        </button>
        <button
          onClick={() => navigate('/hod/sessions')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === 'sessions' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Manage Sessions
        </button>
        <button
          onClick={() => navigate('/hod/monitor')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === 'monitor' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Clearance Monitor
        </button>
      </motion.div>

      {activeTab === 'approvals' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="space-y-4"
        >
          {pendingApprovals.length === 0 ? (
            <Card className="text-center py-16">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-black text-gray-900 tracking-tight">No Pending Approvals</h3>
              <p className="text-gray-500 font-medium mt-1">All departmental clearance requests have been processed.</p>
            </Card>
          ) : (
            pendingApprovals.map((app, idx) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 * idx }}
              >
                <Card className="hover:border-blue-200 transition-all duration-300 group">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0 group-hover:scale-110 transition-transform">
                        <span className="font-black text-lg">{app.studentName[0]}</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-lg font-black text-gray-900 tracking-tight">{app.studentName}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" /> {app.requestType}
                          </p>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="text-sm font-medium text-gray-500 mt-2">{app.studentEmail}</p>
                      </div>
                    </div>

                    <div className="lg:w-1/2 flex flex-col sm:flex-row items-end gap-4">
                      <div className="flex-1 w-full">
                        <Input 
                          placeholder="Add remarks..."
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
      )}

      {activeTab === 'monitor' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {allRequests.length === 0 ? (
            <Card className="text-center py-16">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-black text-gray-900 tracking-tight">No Requests Found</h3>
              <p className="text-gray-500 font-medium mt-1">There are no student clearance requests in your department yet.</p>
            </Card>
          ) : (
            allRequests.map((req, idx) => (
              <motion.div key={req.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.1 * idx }}>
                <Card className="hover:border-blue-200 transition-all duration-300 group">
                  <div className="flex flex-col lg:flex-row gap-6 items-center">
                    <div className="flex-1 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
                        <span className="font-black text-lg">{req.studentName ? req.studentName[0] : '?'}</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-lg font-black text-gray-900 tracking-tight">{req.studentName}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" /> ROLL NO: {req.rollNo}
                          </p>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> {new Date(req.createdAt).toLocaleDateString()}
                          </p>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" /> {req.type}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                        <Badge variant={req.status === 'APPROVED_BY_HOD' ? 'success' : req.status === 'REJECTED' ? 'danger' : 'warning'}>
                          {req.status?.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/hod/requests/${req.id}`)}>
                        Details
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </motion.div>
      )}

      {activeTab === 'sessions' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {sessions.map((session, idx) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 * idx }}
            >
              <Card 
                title={session.name}
                subtitle={`${new Date(session.startDate).toLocaleDateString()} - ${new Date(session.endDate).toLocaleDateString()}`}
                headerAction={
                  session.isActive ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="neutral">Inactive</Badge>
                  )
                }
              footer={
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="text-blue-600 font-black">
                    View Details
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => openManageModal(session)}
                  >
                    Enroll Students & Faculty
                  </Button>
                </div>
              }
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Enrolled Students</span>
                  <span className="font-black text-gray-900">{session.enrolledStudents || 0}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full" 
                    style={{ width: `${session.enrolledStudents ? ((session.clearancesCompleted || 0) / session.enrolledStudents) * 100 : 0}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <Users className="w-3.5 h-3.5" />
                  <span>{session.clearancesCompleted || 0} Clearances Completed</span>
                </div>
              </div>
            </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Excel Upload Modal */}
      {isExcelModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-gray-900">Bulk Upload (Excel)</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsExcelModalOpen(false)}>
                <XCircle className="w-6 h-6 text-gray-400" />
              </Button>
            </div>

            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-xl space-y-2">
                <p className="text-sm font-bold text-blue-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Excel Format Instructions
                </p>
                <ul className="text-xs text-blue-700 space-y-1 list-disc pl-4">
                  <li><strong>Row 1:</strong> Session Name (e.g., Spring 2026)</li>
                  <li><strong>Row 2:</strong> Headers (Faculty Name, Faculty UserID, Student Login IDs, Subject Name)</li>
                  <li><strong>Row 3+:</strong> Data rows</li>
                  <li><strong>Student Login IDs:</strong> Comma-separated emails (e.g., student.a@college.edu)</li>
                </ul>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Excel File</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-400 transition-colors cursor-pointer relative">
                  <input 
                    type="file" 
                    accept=".xlsx, .xls"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
                  />
                  <div className="space-y-2">
                    <FileText className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="text-sm font-medium text-gray-600">
                      {excelFile ? excelFile.name : 'Click or drag Excel file here'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button variant="outline" onClick={() => setIsExcelModalOpen(false)}>Cancel</Button>
                <Button 
                  onClick={handleExcelUpload}
                  isLoading={uploadingExcel}
                  disabled={!excelFile}
                >
                  Upload & Process
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Manage Session Modal */}
      {isManageModalOpen && selectedSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-gray-900">Manage Session: {selectedSession.name}</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsManageModalOpen(false)}>
                <XCircle className="w-6 h-6 text-gray-400" />
              </Button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-widest">Assign Faculty to Subjects</h3>
                <div className="space-y-3">
                  {hodDeptId && users.filter(u => u && u.role === 'FACULTY' && u.departmentId === hodDeptId).map(faculty => (
                    <div key={faculty.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                      <div className="flex-1">
                        <p className="font-bold text-gray-900">{faculty.firstName} {faculty.lastName}</p>
                        <p className="text-xs text-gray-500">{faculty.email}</p>
                      </div>
                      <div className="w-1/2">
                        <Input 
                          placeholder="Subject Name (e.g., Data Structures)" 
                          value={facultyAssignments[faculty.id] || ''}
                          onChange={(e) => setFacultyAssignments(prev => ({ ...prev, [faculty.id]: e.target.value }))}
                        />
                      </div>
                    </div>
                  ))}
                  {users.filter(u => u.role === 'FACULTY' && u.departmentId === hodDeptId).length === 0 && (
                    <p className="text-sm text-gray-500 italic">No faculty found in your department.</p>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-blue-900">Automatic Student Enrollment</p>
                  <p className="text-xs text-blue-700 mt-1">
                    Clicking save will automatically enroll all <strong>{totalStudents}</strong> students in your department into this session and generate their clearance requests.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button variant="outline" onClick={() => setIsManageModalOpen(false)}>Cancel</Button>
                <Button 
                  onClick={handleEnrollAndAssign}
                  isLoading={managingSession === selectedSession.id}
                >
                  Save & Enroll
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </motion.div>
  );
};

export default HODDashboard;
