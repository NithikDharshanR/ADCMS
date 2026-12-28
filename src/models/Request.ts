export type RequestStatus = 'PENDING' | 'IN_PROGRESS' | 'REJECTED' | 'APPROVED_PENDING_HOD' | 'APPROVED_BY_PRINCIPAL' | 'APPROVED';
export type RequestType = 'BONAFIDE' | 'EXAM_SESSION';

export interface Request {
  id: number;
  student_id: number;
  type: RequestType;
  status: RequestStatus;
  session_id?: number;
  reason?: string;
  declaration_path?: string;
  reapply_count: number;
  created_at: Date;
  updated_at: Date;
}
