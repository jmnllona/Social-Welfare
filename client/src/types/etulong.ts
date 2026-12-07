export type Role = "guest" | "DONOR" | "BENEFICIARY" | "ADMIN";
export type Status = "PENDING" | "RECEIVED" | "APPROVED" | "COMPLETED" | "REJECTED";
export type Screen = "home" | "login" | "register" | "donate" | "request";

export interface Donation {
  id: string;
  donor: string;
  type: string;
  value: string;
  status: Status;
  date: string;
}

export interface AssistanceRequest {
  id: string;
  name: string;
  type: string;
  detail: string;
  status: Status;
  date: string;
}

export interface User { id: string; name: string; email: string; role: Exclude<Role, "guest">; }

export interface DashboardSummary {
  donations: number;
  pending: number;
  helped: number;
  cash: string;
}
