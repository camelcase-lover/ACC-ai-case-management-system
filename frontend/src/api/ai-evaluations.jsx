import { request, BASE_URL } from './client.jsx'

export function listComplaintAiEvaluations(complaintId) {
  return request(`${BASE_URL}/v1/list/ai/evals/${encodeURIComponent(complaintId)}`, { method: 'GET' })
}

export function evaluateComplaint(complaintId) {
  return request(`${BASE_URL}/v1/eval/${encodeURIComponent(complaintId)}`, { method: 'POST' })
}
