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


// The fields a requester fills in on the form. Everything else (id, tracking_code,
// status, timestamps) is set by the server or the database.
export type NewLoanRequest = Pick<LoanRequest,
  "equipment_id" | "requester_name" | "requester_email" | "department" |
  "purpose" | "needed_from" | "needed_until">;

//loan request and the name of its equipment
export interface LoanRequestWithItem extends LoanRequest {
    equipment_name: string;
}