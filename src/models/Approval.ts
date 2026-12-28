export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'NOT_APPLICABLE';

export interface Approval {
  id: number;
  request_id: number;
  department_id?: number;
  role_id?: number;
  status: ApprovalStatus;
  approver_id?: number;
  remarks?: string;
  actioned_at?: Date;
  updated_at: Date;
}
