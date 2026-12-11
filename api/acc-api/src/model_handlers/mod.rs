pub mod ai_client;
pub mod model_query;

use serde_json::Value;

pub fn build_complaint_input(
    complaint: &Value,
    documents: &[Value],
) -> Value{
    serde_json::json!({
        "complaint": complaint,
        "documents": documents,
    })
}
