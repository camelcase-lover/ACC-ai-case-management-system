// frontend/src/utils/constant.js

export const USER_ROLES = {
  CITIZEN: "citizen",
  OFFICER: "acc_officer",
  INVESTIGATOR: "investigator",
  ADMIN: "admin",
};

export const CASE_STATUSES = [
  { key: "submitted", label: "Submitted", labelSw: "Imewasilishwa", step: 1 },
  { key: "triage", label: "Initial Review & Triage", labelSw: "Mapitio ya Awali", step: 2 },
  { key: "awaiting_info", label: "Awaiting Missing Info", labelSw: "Inasubiri Maelezo Zaidi", step: 2 },
  { key: "investigation", label: "Under Investigation", labelSw: "Inachunguzwa", step: 3 },
  { key: "ihadr_mediation", label: "IHADR Mediation", labelSw: "Usuluhishi wa Ndani", step: 4 },
  { key: "tribunal_referral", label: "Disciplinary Tribunal", labelSw: "Mahakama ya Nidhamu", step: 4 },
  { key: "resolved", label: "Resolved / Closed", labelSw: "Imekamilika", step: 5 },
];

export const MISCONDUCT_CATEGORIES = [
  "Withholding Client Funds",
  "Failure to Account",
  "Professional Negligence / Delay",
  "Conflict of Interest",
  "Practising Without a Valid Certificate",
  "Overcharging / Fee Dispute",
];

export const SEVERITY_LEVELS = {
  HIGH: { label: "High", color: "red" },
  MEDIUM: { label: "Medium", color: "amber" },
  LOW: { label: "Low", color: "emerald" },
};


