# 07 — Frontend API Integration

This document defines the exact frontend integration structure, TypeScript interfaces, and function signatures. The frontend and backend teams share one contract (`04-API-CONTRACT.md`, `./api/openapi.yaml`). These interfaces mirror that contract exactly.

## File structure

```
src/
  api/
    client.ts          # shared fetch client (base URL, timeout, error handling)
    complaints.ts      # complaint intake + public tracking
    documents.ts       # document upload, list, status, process trigger
    cases.ts           # officer queue + case detail
    transactions.ts    # transaction review (confirm/correct/reject)
    audit.ts           # audit history
  types/
    api.ts             # shared: ErrorResponse, Paginated, ApiError
    complaint.ts       # complaint create/response/tracking types
    document.ts        # document types
    transaction.ts     # transaction + reconciliation types
    case.ts            # case detail type
  hooks/               # optional React wrappers (async)
    useComplaints.ts
    useCase.ts
    useDocuments.ts
    useReconciliation.ts
```

**Note:** The repo is plain JavaScript (`.jsx`). These interfaces are TypeScript for clarity; the frontend owner may implement them as JS objects with JSDoc or migrate files to `.tsx` incrementally. The shape must match regardless.

## Base URL, timeouts, errors

- Base URL: `VITE_API_URL` env var (`src/.env.example` declares `VITE_API_URL=`). Default to `http://localhost:8000/api/v1` in dev if unset.
- Timeout: 30 seconds per request.
- Errors: throw a typed `ApiError` with `status`, `code`, `message`, `details`. Non-2xx responses parse the standard error body.
- File uploads: `FormData`; progress not required for MVP.
- All functions are **asynchronous** (return Promises).

## types/api.ts

```ts
export interface ErrorResponse {
  error: {
    code: string
    message: string
    details?: Record<string, string>
  }
}

export interface ApiError extends Error {
  status: number
  code: string
  message: string
  details?: Record<string, string>
}

export interface Paginated<T> {
  items: T[]
  limit: number
  offset: number
  total: number
}

export type ReviewStatus = 'pending' | 'confirmed' | 'corrected' | 'rejected'
export type ComplaintStatus = 'submitted' | 'triage' | 'awaiting_info' | 'investigation' | 'ihadr_mediation' | 'tribunal_referral' | 'resolved'
export type DocStatus = 'pending' | 'processing' | 'completed' | 'failed'
```

## types/complaint.ts

```ts
export interface CreateComplaintRequest {
  complainantName: string
  complainantPhone?: string
  complainantEmail?: string
  complainantCounty?: string
  advocateName: string
  advocateFirm?: string
  incidentSummary: string
  claimedAmount?: string        // decimal string
  currency?: string             // ISO 4217, default KES
}

export interface CreateComplaintResponse {
  id: string                    // UUID
  reference: string             // ACC-2026-0419
  status: ComplaintStatus
  createdAt: string             // ISO-8601 UTC
}

export interface TrackingResponse {
  reference: string
  status: ComplaintStatus
  advocateName: string
  disputeCategory: string
  assignedOfficer: string
  submittedAt: string
  progress: Array<{
    stage: string
    completed: boolean
    active?: boolean
  }>
  actionRequested?: {
    heading: string
    message: string
  }
}
```

## types/document.ts

```ts
export interface Document {
  id: string
  complaintId: string
  originalFilename: string
  mimeType: string
  sizeBytes: number
  processingStatus: DocStatus
  ocrExcerpt?: string
  uploadedAt: string
}

export interface UploadDocumentResponse {
  id: string
  complaintId: string
  originalFilename: string
  mimeType: string
  sizeBytes: number
  processingStatus: DocStatus
  createdAt: string
}

export interface DocumentStatus {
  id: string
  processingStatus: DocStatus
  ocrStatus?: string
  ocrExcerpt?: string
  failedReason?: string
}
```

## types/transaction.ts

```ts
export interface Transaction {
  id: string
  complaintId: string
  documentId: string
  transactionDate?: string      // YYYY-MM-DD
  amount: string                // decimal string
  currency: string
  payer?: string
  payee?: string
  referenceText?: string
  sourcePage?: number
  sourceExcerpt?: string
  extractionConfidence?: number // 0-1
  reviewStatus: ReviewStatus
  correctedAmount?: string
  reviewedBy?: string
  reviewedAt?: string
}

export interface ReviewTransactionRequest {
  reviewStatus: ReviewStatus
  correctedAmount?: string
  note?: string
}

export interface ReviewTransactionResponse {
  id: string
  reviewStatus: ReviewStatus
  correctedAmount?: string
  reviewedBy: string
  reviewedAt: string
  reconciliation: {
    verifiedTotal: string
    difference: string
  }
}

export interface ReconciliationSummary {
  claimedAmount: string
  verifiedTotal: string
  difference: string
  currency: string
}
```

## types/case.ts

```ts
import type { Transaction, Document, ReconciliationSummary } from './transaction'

export interface ComplaintDetail {
  id: string
  reference: string
  complainantName: string
  complainantPhone?: string
  complainantEmail?: string
  complainantCounty?: string
  advocateName: string
  advocateFirm?: string
  incidentSummary: string
  claimedAmount?: string
  currency: string
  status: ComplaintStatus
  submittedAt: string
}

export interface CaseDetail {
  complaint: ComplaintDetail
  documents: Document[]
  transactions: Transaction[]
  reconciliation: ReconciliationSummary
  auditEvents: AuditEvent[]
}

export interface AuditEvent {
  id: string
  actorType: 'citizen' | 'officer' | 'system'
  actorId?: string
  eventType: string
  createdAt: string
  details?: Record<string, unknown>
}
```

## types/case.ts (queue item)

```ts
export interface QueueItem {
  id: string
  reference: string
  complainantName: string
  advocateName: string
  primaryCategory: string
  confidence: number
  claimedAmount?: string
  currency: string
  slaDueAt?: string
  status: ComplaintStatus
  severity: 'HIGH' | 'MEDIUM' | 'LOW'
}
```

## api/client.ts

```ts
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
const TIMEOUT_MS = 30_000

class ApiError extends Error {
  status: number
  code: string
  details?: Record<string, string>
  constructor(status, code, message, details) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
    this.name = 'ApiError'
  }
}

async function request<T>(input: RequestInfo, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(input, {
      ...init,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    })
    clearTimeout(timeout)
    if (!res.ok) {
      let body: ErrorResponse = { error: { code: res.statusText, message: res.statusText } }
      try { body = await res.json() } catch {}
      throw new ApiError(res.status, body.error.code, body.error.message, body.error.details)
    }
    if (res.status === 204) return undefined as T
    return res.json()
  } finally {
    clearTimeout(timeout)
  }
}

export { request, ApiError }
export { BASE_URL }
```

## api/complaints.ts

```ts
import { request, BASE_URL, ApiError } from './client'
import type { CreateComplaintRequest, CreateComplaintResponse, TrackingResponse } from '../types/complaint'

export async function createComplaint(payload: CreateComplaintRequest): Promise<CreateComplaintResponse> {
  return request<CreateComplaintResponse>(`${BASE_URL}/complaints`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function trackComplaint(reference: string): Promise<TrackingResponse> {
  return request<TrackingResponse>(`${BASE_URL}/tracking/${encodeURIComponent(reference)}`, {
    method: 'GET',
  })
}
```

- `createComplaint`: POST `/complaints`. Throws `ApiError` on 400/409.
- `trackComplaint`: GET `/tracking/{reference}`. Throws `ApiError` on 404.

## api/documents.ts

```ts
import { request, BASE_URL, ApiError } from './client'
import type { UploadDocumentResponse, Document, DocumentStatus, Paginated } from '../types/document'

export async function uploadDocument(complaintId: string, file: File): Promise<UploadDocumentResponse> {
  const form = new FormData()
  form.append('file', file)
  return request<UploadDocumentResponse>(`${BASE_URL}/complaints/${complaintId}/documents`, {
    method: 'POST',
    // do NOT set Content-Type; browser sets multipart boundary
    body: form,
  })
}

export async function listDocuments(complaintId: string, limit = 20, offset = 0): Promise<Paginated<Document>> {
  const url = new URL(`${BASE_URL}/complaints/${complaintId}/documents`)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))
  return request<Paginated<Document>>(url.toString(), { method: 'GET' })
}

export async function getDocumentStatus(documentId: string): Promise<DocumentStatus> {
  return request<DocumentStatus>(`${BASE_URL}/documents/${documentId}`, { method: 'GET' })
}

export async function triggerProcessing(complaintId: string): Promise<{
  complaintId: string
  status: string
  documentsQueued: number
}> {
  return request(`${BASE_URL}/officer/complaints/${complaintId}/process`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
}
```

- `uploadDocument`: POST multipart. Throws `ApiError` on 404/413/415.

## api/cases.ts

```ts
import { request, BASE_URL, ApiError } from './client'
import type { Paginated, QueueItem, CaseDetail } from '../types/case'

export async function listComplaints(q?: string, filter?: string, limit = 20, offset = 0): Promise<Paginated<QueueItem>> {
  const url = new URL(`${BASE_URL}/officer/complaints`)
  if (q) url.searchParams.set('q', q)
  if (filter) url.searchParams.set('filter', filter)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))
  return request<Paginated<QueueItem>>(url.toString(), { method: 'GET' })
}

export async function getCase(complaintId: string): Promise<CaseDetail> {
  return request<CaseDetail>(`${BASE_URL}/officer/complaints/${complaintId}`, { method: 'GET' })
}
```

## api/transactions.ts

```ts
import { request, BASE_URL, ApiError } from './client'
import type { ReviewTransactionRequest, ReviewTransactionResponse } from '../types/transaction'

export async function reviewTransaction(
  transactionId: string,
  payload: ReviewTransactionRequest,
): Promise<ReviewTransactionResponse> {
  return request<ReviewTransactionResponse>(
    `${BASE_URL}/officer/transactions/${transactionId}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
  )
}
```

## api/audit.ts

```ts
import { request, BASE_URL } from './client'
import type { Paginated, AuditEvent } from '../types/case'

export async function getAudit(complaintId: string, limit = 20, offset = 0): Promise<Paginated<AuditEvent>> {
  const url = new URL(`${BASE_URL}/officer/complaints/${complaintId}/audit`)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))
  return request<Paginated<AuditEvent>>(url.toString(), { method: 'GET' })
}
```

## hooks (optional React wrappers)

Each hook wraps the corresponding API function, returning `{ data, loading, error, mutate }`. Example:

```ts
// src/hooks/useComplaints.ts
export function useComplaints() {
  // ... calls listComplaints, returns state
}
```

## Concrete usage examples

Create a complaint:
```ts
const res = await createComplaint({
  complainantName: 'David Mwangi Kamau',
  advocateName: 'Adv. Kelvin Ochieng Otieno',
  incidentSummary: '...',
  claimedAmount: '1450000.00',
  currency: 'KES',
})
// navigate to /track?id=res.reference
```

Upload a document:
```ts
const input = document.getElementById('file') as HTMLInputElement
const file = input.files?.[0]
const uploaded = await uploadDocument(complaintId, file)
```

Fetch a case:
```ts
const caseDetail = await getCase(caseId)
// caseDetail.reconciliation.verifiedTotal / .difference
```

Fetch officer queue:
```ts
const queue = await listComplaints(undefined, 'high')
```

Review a transaction:
```ts
const reviewed = await reviewTransaction(txId, {
  reviewStatus: 'confirmed',
  correctedAmount: undefined,
  note: 'Matches RTGS slip',
})
```

## Error handling

Wrap every call in `try/catch (err)`. If `err instanceof ApiError`, display `err.message` and `err.details`. Otherwise display a generic message. On 404 for tracking, show "No case found". On 413/415 for upload, show file error.
