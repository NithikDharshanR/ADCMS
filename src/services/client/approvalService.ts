import { authService } from './authService.ts';
import { toast } from 'sonner';

const API_URL = '/api/approvals';

export interface ApprovalAction {
  approvalId: number;
  status: 'APPROVED' | 'REJECTED';
  remarks?: string;
}

export const approvalService = {
  async getPendingApprovals(): Promise<any[]> {
    return authService.fetchWithAuth(`${API_URL}/pending`);
  },

  async actionApproval(action: ApprovalAction): Promise<any> {
    try {
      const data = await authService.fetchWithAuth(`${API_URL}/action`, {
        method: 'POST',
        body: JSON.stringify({
          approval_id: action.approvalId,
          status: action.status,
          remarks: action.remarks
        })
      });
      toast.success(`Request ${action.status.toLowerCase()} successfully`);
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to action approval');
      throw error;
    }
  },

  async uploadExcel(file: File): Promise<any> {
    const token = authService.getToken();
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch(`/api/excel/upload-excel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to upload Excel');
      }
      
      toast.success('Excel file processed successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload Excel');
      throw error;
    }
  }
};
