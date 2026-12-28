import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Info
} from 'lucide-react';
import { sessionService, Session } from '../../services/client/sessionService.ts';
import { requestService } from '../../services/client/requestService.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Spinner } from '../../components/ui/Spinner.tsx';
import { Alert } from '../../components/ui/Alert.tsx';

const NewRequest: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<string>('');
  const [requestType, setRequestType] = useState<string>('BONAFIDE');
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const data = await sessionService.getSessions();
        const activeSessions = data.filter(s => s && s.isActive);
        setSessions(activeSessions);
        if (activeSessions.length > 0 && activeSessions[0]) {
          setSelectedSession(activeSessions[0].id.toString());
        }
      } catch (err: any) {
        setError('Failed to load academic sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) {
      setError('Please select an academic session');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await requestService.createRequest({ sessionId: parseInt(selectedSession), type: requestType });
      navigate('/student/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size="lg" label="Preparing your request form..." />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl mx-auto space-y-8"
    >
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
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">New Clearance Request</h1>
          <p className="text-gray-500 font-medium mt-1">Submit a new application for dues clearance</p>
        </div>
      </div>

      {error && (
        <Alert variant="danger" title="Submission Error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">Academic Session</span>
                  <select
                    value={selectedSession}
                    onChange={(e) => setSelectedSession(e.target.value)}
                    className="mt-2 block w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium bg-gray-50"
                    required
                  >
                    <option value="" disabled>Select a session</option>
                    {sessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {session.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">Request Type</span>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {['BONAFIDE', 'EXAM_CLEARANCE', 'TC_CLEARANCE', 'OTHER'].map((type) => (
                      <div 
                        key={type}
                        onClick={() => setRequestType(type)}
                        className={`
                          cursor-pointer p-4 rounded-xl border-2 transition-all flex items-center gap-3
                          ${requestType === type 
                            ? 'border-blue-600 bg-blue-50/50' 
                            : 'border-gray-100 bg-white hover:border-gray-200'}
                        `}
                      >
                        <div className={`
                          w-5 h-5 rounded-full border-2 flex items-center justify-center
                          ${requestType === type ? 'border-blue-600' : 'border-gray-300'}
                        `}>
                          {requestType === type && <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
                        </div>
                        <span className={`text-sm font-bold ${requestType === type ? 'text-blue-700' : 'text-gray-600'}`}>
                          {type?.replace('_', ' ') || 'Other'}
                        </span>
                      </div>
                    ))}
                  </div>
                </label>
              </div>

              <div className="pt-6 border-t border-gray-50 flex items-center justify-end gap-4">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="primary" 
                  isLoading={submitting}
                  leftIcon={<CheckCircle2 className="w-5 h-5" />}
                  className="px-8"
                >
                  Submit Request
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-6"
        >
          <Card className="bg-gray-50 border-none">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" />
              Instructions
            </h3>
            <ul className="space-y-3">
              {[
                'Ensure you have cleared all library dues.',
                'Check with your department for any pending laboratory items.',
                'Verify your fee payment status with the accounts office.',
                'The process typically takes 3-5 working days.'
              ].map((text, i) => (
                <li key={i} className="flex gap-3 text-xs font-medium text-gray-600 leading-relaxed">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white flex items-center justify-center text-blue-600 font-bold border border-gray-100">
                    {i + 1}
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </Card>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-100">
            <div className="flex items-center gap-3 text-yellow-700 mb-3">
              <AlertCircle className="w-5 h-5" />
              <span className="font-black text-sm uppercase tracking-wider">Important Note</span>
            </div>
            <p className="text-xs font-medium text-yellow-800 leading-relaxed">
              Once submitted, you cannot edit your request. Please double-check all details before clicking submit.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default NewRequest;
