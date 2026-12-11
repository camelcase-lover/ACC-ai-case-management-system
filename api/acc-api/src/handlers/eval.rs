use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use serde_json::{json, Value};
use uuid::Uuid;
use diesel::prelude::*;
use std::future::Future;
use crate::model_handlers::model_query::{
    classify_complaint,
    extract_financial_data,
    check_evidence_discrepancies,
    generate_investigation_summary,
    check_missing_information,
};
use crate::data::complaints_data::{Complaint, ComplaintStatus};
use crate::pdf_extractor::extractor::extract_document;
use crate::model_handlers::model_query::build_ai_document_context;
use crate::state::AppState;
use crate::middleware::auth_extractor::IsAuthenticated;

async fn checker_to<F>(
    state: &AppState,
    complaint_id: Uuid,
    task_type: &str,
    task: F,
) -> anyhow::Result<Value>
where
    F: Future<Output = anyhow::Result<Value>>,
{

    let mut conn = state.db.get_read();
    let existing = crate::schema::complaint_ai_analyses::table
            .filter(crate::schema::complaint_ai_analyses::complaint_id.eq(complaint_id))
            .filter(crate::schema::complaint_ai_analyses::task_type.eq(task_type))
            .select((crate::schema::complaint_ai_analyses::status,
                    crate::schema::complaint_ai_analyses::results,
            ))
            .first::<(String, Value)>(&mut conn)
            .optional()?;

    if let Some((status, results)) = existing {
        if status == "completed" {
            println!("Skipping completed task: {task_type}");
            return Ok(results);
        }
    }

    save_ai_task(
        state,
        complaint_id,
        task_type,
        json!({}),
        "running",
    )?;

    println!("Executing AI task: {task_type}");

    let results = match task.await {
        Ok(results) => results,
        Err(error) => {
            save_ai_task(
                state,
                complaint_id,
                task_type,
                json!({}),
                "failed",
            )?;

            return Err(error);
        }
    };

    save_ai_task(
        state,
        complaint_id,
        task_type,
        results.clone(),
        "completed",
    )?;

    println!("Completed AI task: {task_type}");

    Ok(results)
}

fn save_ai_task(
    state: &AppState,
    complaint_id: Uuid,
    task_type: &str,
    results: Value,
    task_status: &str,
) -> anyhow::Result<()> {
 
    let mut conn = state.db.get_write();

    diesel::insert_into(crate::schema::complaint_ai_analyses::table)
        .values((
            crate::schema::complaint_ai_analyses::complaint_id.eq(complaint_id),
            crate::schema::complaint_ai_analyses::task_type.eq(task_type),
            crate::schema::complaint_ai_analyses::results.eq(results.clone()),
            crate::schema::complaint_ai_analyses::status.eq(task_status),
        ))
        .on_conflict((crate::schema::complaint_ai_analyses::complaint_id, crate::schema::complaint_ai_analyses::task_type))
        .do_update()
        .set((
            crate::schema::complaint_ai_analyses::results.eq(results),
            crate::schema::complaint_ai_analyses::status.eq(task_status),
        ))
        .execute(&mut conn)?;

    Ok(())
}

async fn run_evaluation(
    state: &AppState,
    complaint_id: Uuid,
    ai_input: &Value,
) -> anyhow::Result<Value> {
    let missing_information = checker_to(
        state,
        complaint_id,
        "check missing complaint information",
        check_missing_information(&state.ai, ai_input),
    ).await?;

    let classification = checker_to(
        state,
        complaint_id,
        "complaint classification",
        classify_complaint(&state.ai, ai_input),
    ).await?;

    let financial_data = checker_to(
        state,
        complaint_id,
        "financial data extraction",
        extract_financial_data(&state.ai, ai_input),
    ).await?;

    let evidence_discrepancies = checker_to(
        state,
        complaint_id,
        "evidence discrepancy analysis",
        check_evidence_discrepancies(&state.ai, ai_input),
    ).await?;

    let investigation_summary = checker_to(
        state,
        complaint_id,
        "investigation summary",
        generate_investigation_summary(&state.ai, ai_input),
    ).await?;

    Ok(json!({
        "complaint_id": complaint_id,
        "evaluation_status": "completed",
        "checks": {
            "missing_information": missing_information,
            "classification": classification,
            "financial_data": financial_data,
            "evidence_discrepancies": evidence_discrepancies,
            "investigation_summary": investigation_summary
        }
    }))
}

pub async fn evaluate(
    State(state): State<AppState>,
    IsAuthenticated { user_id }: IsAuthenticated,
    Path(complaint_id): Path<Uuid>,
) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
        let mut conn = state.db.get_read();
        let mut write_conn = state.db.get_write();

      diesel::update(crate::schema::complaints::table)
        .filter(crate::schema::complaints::complaint_id.eq(complaint_id))
        .set(crate::schema::complaints::status.eq(ComplaintStatus::UnderReview))
        .execute(&mut write_conn)
        .map_err(|err|{
            eprintln!("Could not update complaint status {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Could not update complaint status"
                }))
            )
        })?;

        let complaint = crate::schema::complaints::table
            .filter(crate::schema::complaints::complaint_id.eq(complaint_id))
            .first::<Complaint>(&mut conn)
            .map_err(|err| {
                eprintln!("Failed to fetch complaint: {err}");

                (
                    StatusCode::NOT_FOUND,
                    Json(json!({
                        "success": false,
                        "message": "Complaint not found"
                    })),
                )
            })?;

    let document_keys = crate::schema::complaint_documents::table
            .filter(crate::schema::complaint_documents::complaint_id.eq(complaint_id))
            .select(crate::schema::complaint_documents::object_key)
            .load::<String>(&mut conn)
            .map_err(|err| {
                eprintln!("Failed to fetch complaint documents: {err}");

                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    Json(json!({
                        "success": false,
                        "message": "Failed to retrieve complaint documents"
                    })),
                )
            })?;

    let mut extracted_documents = Vec::new();

    for object_key in document_keys {
        let bytes = state
            .filestorage
            .download_file(&object_key)
            .await
            .map_err(|err| {
                eprintln!("Document download failed: {err}");

                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    Json(json!({
                        "success": false,
                        "message": "Failed to download complaint evidence"
                    })),
                )
            })?;

        let filename = object_key
            .split('/')
            .nth(2)
            .unwrap_or("document")
            .to_string();

        let extracted = extract_document(
            filename,
            "application/pdf",
            bytes,
        )
        .await
        .map_err(|err| {
            eprintln!("Document extraction failed: {err}");

            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "success": false,
                    "message": "Failed to extract document content"
                })),
            )
        })?;

        extracted_documents.push(extracted);
    }

    let complaint_input = json!({
        "complainant_name": complaint.complainant_name,
        "complainant_phone": complaint.complainant_phone,
        "complainant_email": complaint.complainant_email,
        "incident_county": complaint.incident_county,
        "advocate_name": complaint.advocate_name,
        "law_firm": complaint.law_firm,
        "lsk_practising_number": complaint.lsk_practising_number,
        "date_of_incident": complaint.date_of_incident.to_string(),
        "disputed_amount": complaint.disputed_amount.as_ref()
            .map(|amount| format!("{} {}", complaint.currency, amount)),
        "currency": complaint.currency,
        "description": complaint.description,
        "documents": build_ai_document_context(&extracted_documents)
    });

    let evaluation = run_evaluation(
        &state,
        complaint_id,
        &complaint_input,
    )
    .await
    .map_err(|err| {
        eprintln!("Complaint evaluation failed: {err}");

        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({
                "success": false,
                "message": "Complaint evaluation failed"
            })),
        )
    })?;
    Ok(Json(json!({
        "success": true,
        "complaint_id": complaint_id,
        "evaluation": evaluation
    })))
}
