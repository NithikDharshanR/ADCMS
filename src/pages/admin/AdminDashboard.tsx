import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar, 
  Settings, 
  Plus, 
  UserPlus, 
  ShieldCheck, 
  Trash2, 
  Edit2, 
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { userService, User } from '../../services/client/userService.ts';
import { sessionService, Session } from '../../services/client/sessionService.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Table } from '../../components/ui/Table.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';
import { Input } from '../../components/ui/Input.tsx';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;
  const activeTab = currentPath.includes('sessions') ? 'sessions' : 
                    currentPath.includes('settings') ? 'settings' : 'users';
  
  // Create Session State
  const [isCreateSessionOpen, setIsCreateSessionOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionStart, setNewSessionStart] = useState('');
  const [newSessionEnd, setNewSessionEnd] = useState('');
  const [creatingSession, setCreatingSession] = useState(false);

  // Edit Session State
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editSessionName, setEditSessionName] = useState('');
  const [editSessionStart, setEditSessionStart] = useState('');
  const [editSessionEnd, setEditSessionEnd] = useState('');
  const [editSessionActive, setEditSessionActive] = useState(true);
  const [updatingSession, setUpdatingSession] = useState(false);

  // Create User State
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [newUserFirstName, setNewUserFirstName] = useState('');
  const [newUserLastName, setNewUserLastName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('STUDENT');
  const [creatingUser, setCreatingUser] = useState(false);

  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const [usersData, sessionsData] = await Promise.all([
        userService.getUsers(),
        sessionService.getSessions()
      ]);
      setUsers(usersData);
      setSessions(sessionsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch admin data');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(false), 10000);
    return () => clearInterval(interval);
  }, []);

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await userService.deleteUser(id);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete user');
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionName || !newSessionStart || !newSessionEnd) {
      setError('Please fill in all session fields');
      return;
    }
    setCreatingSession(true);
    try {
      await sessionService.createSession(
        newSessionName,
        newSessionStart,
        newSessionEnd
      );
      setIsCreateSessionOpen(false);
      setNewSessionName('');
      setNewSessionStart('');
      setNewSessionEnd('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to create session');
    } finally {
      setCreatingSession(false);
    }
  };

  const handleUpdateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSessionId || !editSessionName || !editSessionStart || !editSessionEnd) {
      setError('Please fill in all session fields');
      return;
    }
    setUpdatingSession(true);
    try {
      await sessionService.updateSession(editingSessionId, {
        name: editSessionName,
        startDate: editSessionStart,
        endDate: editSessionEnd,
        isActive: editSessionActive
      });
      setEditingSessionId(null);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to update session');
    } finally {
      setUpdatingSession(false);
    }
  };

  const handleArchiveSession = async (id: number) => {
    if (!confirm('Are you sure you want to archive this session?')) return;
    try {
      await sessionService.updateSession(id, { isActive: false });
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to archive session');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserFirstName || !newUserLastName || !newUserEmail || !newUserPassword || !newUserRole) {
      setError('Please fill in all user fields');
      return;
    }
    setCreatingUser(true);
    try {
      await userService.createUser({
        firstName: newUserFirstName,
        lastName: newUserLastName,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole
      });
      setIsCreateUserOpen(false);
      setNewUserFirstName('');
      setNewUserLastName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserRole('STUDENT');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to create user');
    } finally {
      setCreatingUser(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user && (
      user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (loading && users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Loading system administration..." />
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
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Administration</h1>
          <p className="text-gray-500 font-medium mt-1">Manage users, sessions, and system configuration</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="primary" 
            leftIcon={<UserPlus className="w-5 h-5" />} 
            className="shadow-lg shadow-blue-200"
            onClick={() => setIsCreateUserOpen(true)}
          >
            Create User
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
            onClick={() => navigate('/admin/users')}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/20">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-100 uppercase tracking-widest">Total Users</p>
                <p className="text-3xl font-black mt-0.5">{users.length}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card 
            className="bg-white border-gray-100 cursor-pointer hover:scale-[1.02] transition-transform"
            onClick={() => navigate('/admin/sessions')}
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
          <Card 
            className="bg-gray-900 text-white border-none shadow-xl shadow-gray-200 cursor-pointer hover:scale-[1.02] transition-transform"
            onClick={() => navigate('/admin/settings')}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/10">
                <ShieldCheck className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">System Health</p>
                <p className="text-lg font-black mt-0.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  Operational
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {error && (
        <Alert variant="danger" title="Admin Error" onClose={() => setError(null)}>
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
          onClick={() => navigate('/admin/users')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === 'users' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          User Management
        </button>
        <button
          onClick={() => navigate('/admin/sessions')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === 'sessions' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Academic Sessions
        </button>
        <button
          onClick={() => navigate('/admin/settings')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === 'settings' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          System Settings
        </button>
      </motion.div>

      {activeTab === 'users' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="space-y-6"
        >
          {isCreateUserOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Card title="Create New User" className="border-blue-200 shadow-lg shadow-blue-50 mb-6">
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="First Name" 
                    placeholder="John" 
                    value={newUserFirstName}
                    onChange={(e) => setNewUserFirstName(e.target.value)}
                    required
                  />
                  <Input 
                    label="Last Name" 
                    placeholder="Doe" 
                    value={newUserLastName}
                    onChange={(e) => setNewUserLastName(e.target.value)}
                    required
                  />
                  <Input 
                    label="Email" 
                    type="email" 
                    placeholder="john.doe@college.edu" 
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    required
                  />
                  <Input 
                    label="Password" 
                    type="password" 
                    placeholder="••••••••" 
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    required
                  />
                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-gray-700">Role</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                    >
                      <option value="STUDENT">Student</option>
                      <option value="FACULTY">Faculty</option>
                      <option value="HOD">HOD</option>
                      <option value="PRINCIPAL">Principal</option>
                      <option value="LIBRARY_STAFF">Library Staff</option>
                      <option value="FINANCE_STAFF">Finance Staff</option>
                      <option value="TRANSPORT_STAFF">Transport Staff</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-2 justify-end">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsCreateUserOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="primary" 
                    isLoading={creatingUser}
                  >
                    Create User
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input 
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-5 h-5" />}
                className="bg-white border-gray-100 shadow-sm rounded-2xl"
              />
            </div>
            <Button variant="outline" leftIcon={<Filter className="w-5 h-5" />} className="bg-white border-gray-100 shadow-sm rounded-2xl">
              Filters
            </Button>
          </div>

          <Table<User>
            data={filteredUsers}
            isLoading={loading}
            emptyMessage="No users found"
            columns={[
              { 
                header: 'User', 
                accessor: (user: User) => (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 font-black">
                      {user.firstName[0]}{user.lastName[0]}
                    </div>
                    <div>
                      <p className="font-black text-gray-900 tracking-tight">{user.firstName} {user.lastName}</p>
                      <p className="text-xs font-medium text-gray-500">{user.email}</p>
                    </div>
                  </div>
                )
              },
              { 
                header: 'Status', 
                accessor: (user: User) => (
                  user.isActive ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="danger">Inactive</Badge>
                  )
                )
              },
              { 
                header: 'Joined', 
                accessor: (user: User) => user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A',
                className: 'text-gray-500 font-medium'
              },
              {
                header: 'Actions',
                accessor: (user: User) => (
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-blue-600">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-gray-400 hover:text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteUser(user.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ),
                align: 'right'
              }
            ]}
          />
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
            <motion.div key={session.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 * idx }}>
            {editingSessionId === session.id ? (
              <Card title="Edit Academic Session" className="border-blue-200 shadow-lg shadow-blue-50">
                <form onSubmit={handleUpdateSession} className="space-y-4">
                  <Input 
                    label="Session Name" 
                    value={editSessionName}
                    onChange={(e) => setEditSessionName(e.target.value)}
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="Start Date" 
                      type="date" 
                      value={editSessionStart}
                      onChange={(e) => setEditSessionStart(e.target.value)}
                      required
                    />
                    <Input 
                      label="End Date" 
                      type="date" 
                      value={editSessionEnd}
                      onChange={(e) => setEditSessionEnd(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <input 
                      type="checkbox" 
                      id={`active-${session.id}`}
                      checked={editSessionActive}
                      onChange={(e) => setEditSessionActive(e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`active-${session.id}`} className="text-sm font-medium text-gray-700">
                      Session is Active
                    </label>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setEditingSessionId(null)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      variant="primary" 
                      className="flex-1"
                      isLoading={updatingSession}
                    >
                      Save
                    </Button>
                  </div>
                </form>
              </Card>
            ) : (
              <Card 
                key={session.id} 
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
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-blue-600 font-black"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSessionId(session.id);
                        setEditSessionName(session.name);
                        try {
                          const start = new Date(session.startDate);
                          const end = new Date(session.endDate);
                          setEditSessionStart(start.toISOString().split('T')[0]);
                          setEditSessionEnd(end.toISOString().split('T')[0]);
                        } catch (err) {
                          setEditSessionStart(session.startDate ? String(session.startDate).split('T')[0] : '');
                          setEditSessionEnd(session.endDate ? String(session.endDate).split('T')[0] : '');
                        }
                        setEditSessionActive(Boolean(session.isActive));
                      }}
                    >
                      Edit Session
                    </Button>
                    {session.isActive && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleArchiveSession(session.id);
                        }}
                      >
                        Archive
                      </Button>
                    )}
                  </div>
                }
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">System Status</span>
                    <span className="font-black text-gray-900">Operational</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="w-full h-full bg-green-500 rounded-full" />
                  </div>
                </div>
              </Card>
            )}
          </motion.div>
        ))}
          {!isCreateSessionOpen ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 * sessions.length }}>
            <Card 
              className="border-dashed border-2 border-gray-200 bg-gray-50/30 flex flex-col items-center justify-center py-12 cursor-pointer hover:bg-gray-50 hover:border-blue-300 transition-all group"
              onClick={() => setIsCreateSessionOpen(true)}
            >
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-gray-400 group-hover:text-blue-600 group-hover:scale-110 transition-all shadow-sm">
                <Plus className="w-6 h-6" />
              </div>
              <p className="text-sm font-black text-gray-400 mt-4 uppercase tracking-widest group-hover:text-blue-600">Create New Session</p>
            </Card>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 * sessions.length }}>
            <Card title="New Academic Session" className="border-blue-200 shadow-lg shadow-blue-50">
              <form onSubmit={handleCreateSession} className="space-y-4">
                <Input 
                  label="Session Name" 
                  placeholder="e.g., Spring 2024" 
                  value={newSessionName}
                  onChange={(e) => setNewSessionName(e.target.value)}
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input 
                    label="Start Date" 
                    type="date" 
                    value={newSessionStart}
                    onChange={(e) => setNewSessionStart(e.target.value)}
                    required
                  />
                  <Input 
                    label="End Date" 
                    type="date" 
                    value={newSessionEnd}
                    onChange={(e) => setNewSessionEnd(e.target.value)}
                    required
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setIsCreateSessionOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="primary" 
                    className="flex-1"
                    isLoading={creatingSession}
                  >
                    Create
                  </Button>
                </div>
              </form>
            </Card>
            </motion.div>
          )}
        </motion.div>
      )}

      {activeTab === 'settings' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
        <Card title="System Configuration" subtitle="Global settings for the ADCM platform">
          <div className="space-y-8 max-w-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Input label="System Name" defaultValue="Automated Dues Clearance Management System" />
              <Input label="Admin Email" defaultValue="admin@college.edu" />
              <Input label="Certificate Prefix" defaultValue="ADCM-CERT-" />
              <Input label="Max File Size (MB)" defaultValue="5" type="number" />
            </div>
            
            <div className="pt-8 border-t border-gray-50 flex justify-end gap-4">
              <Button variant="outline">Reset Defaults</Button>
              <Button variant="primary" className="px-8">Save Changes</Button>
            </div>
          </div>
        </Card>
        </motion.div>
      )}
    </motion.div>
  );
};

export default AdminDashboard;
