export interface RoleAssignment {
  id: number;
  user_id: number;
  role_id: number;
  department_id?: number;
  assigned_at: Date;
}
