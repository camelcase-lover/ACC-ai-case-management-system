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

export const OFFICER_KPIS = [
  { id: "new_complaints", label: "New Complaints (7d)", value: 28, delta: "+12%", tone: "navy" },
  { id: "high_severity", label: "High Severity Queue", value: 9, delta: "3 urgent", tone: "red" },
  { id: "overdue_sla", label: "SLA Deadlines (<48h)", value: 4, delta: "Action needed", tone: "amber" },
  { id: "resolved_month", label: "Resolved via IHADR / Order", value: 41, delta: "+18%", tone: "emerald" },
];

export const MOCK_CASES = [
  {
    id: "ACC-2026-0419",
    trackingCode: "TRK-88412",
    status: "investigation",
    severity: "HIGH",
    channel: "Web Portal",
    language: "EN",
    submittedAt: "2026-11-28T09:14:00Z",
    slaDueAt: "2026-12-06T17:00:00Z",
    assignedOfficer: "Grace Wanjiku (Senior State Counsel)",
    complainant: {
      fullName: "David Mwangi Kamau",
      phone: "+254 712 348 910",
      email: "dmwangi.kamau@example.co.ke",
      county: "Nairobi",
    },
    advocate: {
      fullName: "Adv. Kelvin Ochieng Otieno",
      firmName: "Otieno & Associates Advocates",
      lskNumber: "P.105/14892/18",
      practicingStatus: "Active (2026 PC Valid)",
    },
    claimAmountKes: 1450000,
    narrative:
      "I instructed Otieno & Associates in March 2026 to act for me in a land sale transaction in Kitengela (Title No. KJD/Kaputiei-North/44812). The purchaser remitted KES 1,450,000 into the firm's client account via RTGS on 14 July 2026. Despite repeated demands and completion of transfer registration in August 2026, the advocate has withheld the proceeds and stopped responding to calls.",
    aiClassification: {
      primaryCategory: "Withholding Client Funds",
      secondaryCategory: "Failure to Account",
      confidence: 0.94,
      recommendedTrack: "Section 53(4)(b) Prosecution / Disciplinary Tribunal",
      extractedEntities: {
        amountKes: "KES 1,450,000",
        propertyRef: "KJD/Kaputiei-North/44812",
        keyDates: ["2026-03-10 (Instruction)", "2026-07-14 (RTGS Deposit)", "2026-08-22 (Title Transfer)"],
      },
      missingInfoAlerts: [
        {
          id: "MI-01",
          severity: "warning",
          field: "Signed Retainer / Fee Agreement",
          message: "No written fee agreement attached to verify agreed legal fee deductions.",
          resolved: false,
        },
        {
          id: "MI-02",
          severity: "info",
          field: "Formal Demand Letter",
          message: "Attach proof of written demand served on the advocate (email or stamped letter).",
          resolved: true,
        },
      ],
    },
    aiSummary: {
      overview:
        "Complainant alleges wrongful retention of KES 1,450,000 land sale proceeds received by respondent advocate via RTGS on 14 July 2026 following a completed Kitengela conveyance.",
      timeline: [
        { date: "2026-03-10", event: "Complainant instructs Otieno & Associates for Kitengela land sale." },
        { date: "2026-07-14", event: "Purchaser transfers KES 1,450,000 to advocate client account (RTGS)." },
        { date: "2026-08-22", event: "Transfer registered in favour of purchaser; funds remain undisbursed." },
        { date: "2026-11-28", event: "Complaint lodged via ACC Web Portal with sale agreement & RTGS slip." },
      ],
    },
    documents: [
      {
        id: "DOC-101",
        name: "Sale_Agreement_KJD_44812.pdf",
        type: "application/pdf",
        size: "1.8 MB",
        uploadedAt: "2026-11-28T09:12:00Z",
        ocrStatus: "Completed",
        ocrExcerpt:
          "CLAUSE 4: Completion balance of KES 1,450,000 shall be deposited into the Vendor's Advocates client account and released within 7 days of registration...",
      },
      {
        id: "DOC-102",
        name: "KCB_RTGS_Confirmation_Slip.jpg",
        type: "image/jpeg",
        size: "640 KB",
        uploadedAt: "2026-11-28T09:13:00Z",
        ocrStatus: "Completed",
        ocrExcerpt:
          "KCB BANK KENYA | RTGS REF: FT2619588412 | BENEFICIARY: OTIENO & ASSOCIATES CLIENT A/C | AMOUNT: KES 1,450,000.00 | DATE: 14/07/2026",
      },
    ],
    similarCases: [
      {
        caseId: "ACC-2024-0892",
        title: "Njoroge v. Muriuki & Co. Advocates",
        similarity: 0.91,
        category: "Withholding Client Funds",
        outcome: "Referred to Disciplinary Tribunal under Sec. 60; advocate ordered to refund KES 1.2M + interest and suspended for 12 months.",
      },
      {
        caseId: "ACC-2025-0144",
        title: "Achieng v. Baraka Legal Chambers",
        similarity: 0.84,
        category: "Failure to Account",
        outcome: "Settled via IHADR consent order after advocate rendered full client account statements within 14 days.",
      },
    ],
    investigationNotes: [
      {
        id: "NOTE-01",
        author: "Grace Wanjiku",
        role: "Senior State Counsel",
        createdAt: "2026-11-29T14:20:00Z",
        content:
          "Verified LSK Roll status: Adv. Kelvin Ochieng holds a valid 2026 Practicing Certificate. Prima facie disciplinary offence disclosed under Section 60. Notice to show cause drafted for dispatch.",
      },
    ],
    tasks: [
      { id: "TSK-1", title: "Serve 14-day Notice to Respond on Respondent Advocate", dueDate: "2026-12-06", completed: false },
      { id: "TSK-2", title: "Request signed fee note from Complainant", dueDate: "2026-12-08", completed: false },
    ],
  },
  {
    id: "ACC-2026-0422",
    trackingCode: "TRK-88459",
    status: "awaiting_info",
    severity: "MEDIUM",
    channel: "WhatsApp Bot",
    language: "SW",
    submittedAt: "2026-12-01T15:40:00Z",
    slaDueAt: "2026-12-09T17:00:00Z",
    assignedOfficer: "Brian Kiprop (State Counsel)",
    complainant: {
      fullName: "Amina Hassan Mohamed",
      phone: "+254 722 901 445",
      email: "amina.hm@example.co.ke",
      county: "Mombasa",
    },
    advocate: {
      fullName: "Adv. Peter Mutua Nzioka",
      firmName: "Nzioka Law Advocates",
      lskNumber: "P.105/19204/21",
      practicingStatus: "Active (2026 PC Valid)",
    },
    claimAmountKes: 180000,
    narrative:
      "Nilimlipa wakili Peter Nzioka KES 180,000 kufungua kesi ya ajali ya barabarani tangu Januari 2026 lakini hajawahi kufika mahakamani wala kunipa nambari ya faili ya korti.",
    aiClassification: {
      primaryCategory: "Professional Negligence / Delay",
      secondaryCategory: "Failure to Account",
      confidence: 0.88,
      recommendedTrack: "Section 53(5) In-House ADR (IHADR)",
      extractedEntities: {
        amountKes: "KES 180,000",
        propertyRef: "N/A (Motor Accident Claim)",
        keyDates: ["2026-01-15 (Payment)", "2026-12-01 (Complaint Lodged)"],
      },
      missingInfoAlerts: [
        {
          id: "MI-03",
          severity: "warning",
          field: "M-Pesa / Bank Payment Receipt",
          message: "Complainant mentioned paying KES 180,000 via WhatsApp voice note; payment receipt not yet uploaded.",
          resolved: false,
        },
      ],
    },
    aiSummary: {
      overview:
        "Swahili WhatsApp complaint alleging 11-month inaction and failure to file a road traffic injury suit after receiving KES 180,000 legal fees.",
      timeline: [
        { date: "2026-01-15", event: "Complainant reportedly paid KES 180,000 legal fees." },
        { date: "2026-12-01", event: "Complaint submitted in Swahili via ACC WhatsApp Bot." },
      ],
    },
    documents: [
      {
        id: "DOC-201",
        name: "WhatsApp_Voice_Note_20261201.ogg",
        type: "audio/ogg",
        size: "410 KB",
        uploadedAt: "2026-12-01T15:39:00Z",
        ocrStatus: "Transcribed (SW -> EN)",
        ocrExcerpt:
          "Nilituma pesa kwa M-Pesa tarehe kumi na tano Januari lakini kila nikipiga simu anasema kesi iko kortini bila kunipa nambari...",
      },
    ],
    similarCases: [
      {
        caseId: "ACC-2025-0510",
        title: "Wambui v. Kilonzo Advocates",
        similarity: 0.86,
        category: "Professional Negligence / Delay",
        outcome: "Resolved via IHADR; advocate refunded 75% of unearned fees and returned client file.",
      },
    ],
    investigationNotes: [],
    tasks: [
      { id: "TSK-3", title: "Follow up via WhatsApp for M-Pesa statement screenshot", dueDate: "2026-12-05", completed: false },
    ],
  },
];

export const MOCK_LEGAL_RAG_SEED = [
  {
    id: "RAG-1",
    question: "What statutory powers does the ACC have when an advocate withholds client funds?",
    answer:
      "Under Section 53(4) of the Advocates Act (Cap. 16), the Commission may investigate the complaint and either refer the matter to the Disciplinary Tribunal under Section 53(4)(b) for prosecution (where sanctions under Section 60 include admonition, suspension up to 5 years, striking off the Roll, or a fine up to KES 1,000,000) or facilitate an amicable settlement under Section 53(5) if not aggravated.",
    citations: [
      "Advocates Act (Cap. 16), Section 53(4)(b) & Section 53(5)",
      "Advocates Act (Cap. 16), Section 60(4)",
      "LSK Code of Standards of Professional Practice & Ethical Conduct (SOPPEC), Rule 7",
    ],
  },
];
