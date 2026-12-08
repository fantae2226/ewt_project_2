export type LoanStatus = "pending" | "approved" | "denied" | "picked_up" | "returned";

export interface LoanRequest {
  id: number;
  tracking_code: string;
  equipment_id: number;
  requester_name: string;
  requester_email: string;
  department: string;
  purpose: string;
  needed_from: string;
  needed_until: string;
  status: LoanStatus;
  decision_reason: string | null;
  created_at: string;
  decided_at: string | null;
  picked_up_at: string | null;
  returned_at: string | null;
}

export interface Equipment {
  id: number;
  name: string;
  category: string;
  description: string | null;
}