use crate::data::complaints_data::{
    Complaint, 
    NewComplaint, 
    ComplaintUpload, 
    RequestComplaintSubmitData, 
    ComplaintDocument, 
    ComplaintAIAnalysis,
    NewComplaintDocument,
    NewComplaintAIAnalysis,
    ComplaintStatus,
};
use axum::{
    extract::{Multipart, State},
    http::StatusCode,
    Extension,
    Json,
};
use crate::model_handlers::model_query::{
    classify_complaint,
    check_missing_information,
    extract_financial_data,
    check_evidence_discrepancies,
    generate_investigation_summary,
    build_ai_document_context
};
use crate::pdf_extractor::extractor::extract_document;
use serde_json::{Value, json};
use crate::state::AppState;
use uuid::Uuid;
use crate::utils::utils::FileStorage;
use ulid::Ulid;
use bigdecimal::BigDecimal;
use diesel::prelude::*;
use crate::middleware::auth_extractor::IsAuthenticated;
use chrono::NaiveDate;

pub async fn parse_complaint_multipart(
    mut multipart: Multipart,
) -> Result<RequestComplaintSubmitData, (StatusCode, Json<serde_json::Value>)> {
    let mut complainant_name = None;
    let mut complainant_phone = None;
    let mut complainant_email = None;
    let mut incident_county = None;
    let mut advocate_name = None;
    let mut law_firm = None;
    let mut lsk_practising_number = None;
    let mut date_of_incident = None;
    let mut disputed_amount = None;
    let mut description = None;
    let mut documents: Vec<ComplaintUpload> = Vec::new();

    while let Some(field) = multipart.next_field().await.map_err(|e| {
        (
            StatusCode::BAD_REQUEST,
            Json(json!({
                "success": false,
                "message": e.to_string()
            })),
        )
    })? {
        let name = field.name().unwrap_or("").to_string();

        match name.as_str() {
            "complainant_name" => {
                complainant_name = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "complainant_phone" => {
                complainant_phone = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "complainant_email" => {
                complainant_email = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "incident_county" => {
                incident_county = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "advocate_name" => {
                advocate_name = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "law_firm" => {
                law_firm = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "lsk_practising_number" => {
                lsk_practising_number = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "date_of_incident" => {
                date_of_incident = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "disputed_amount" => {
                disputed_amount = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "description" => {
                description = Some(field.text().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?);
            }
            "documents" => {
                let filename = field
                    .file_name()
                    .unwrap_or("unknown")
                    .to_string();

                let content_type = field
                    .content_type()
                    .unwrap_or("application/octet-stream")
                    .to_string();

                let bytes = field.bytes().await.map_err(|e| {
                    (StatusCode::BAD_REQUEST, Json(json!({"message": e.to_string()})))
                })?.to_vec();

                documents.push(ComplaintUpload {
                    filename,
                    content_type,
                    bytes,
                });
            }
            _ => {}
        }
    }

    let required = |value: Option<String>, name: &str| {
        value
            .filter(|v| !v.trim().is_empty())
            .ok_or_else(|| {
                (
                    StatusCode::BAD_REQUEST,
                    Json(json!({
                        "success": false,
                        "message": format!("{} is required", name)
                    })),
                )
            })
    };

    let date_string = required(date_of_incident, "Date of incident")?;

    let date_of_incident = NaiveDate::parse_from_str(
        &date_string,
        "%Y-%m-%d",
    )
    .map_err(|e| {
        (
            StatusCode::BAD_REQUEST,
            Json(json!({
                "success": false,
                "message": format!("Invalid incident date: {}", e)
            })),
        )
    })?;

    let disputed_amount = match disputed_amount {
        Some(value) if !value.trim().is_empty() => {
            let amount = value.parse::<BigDecimal>().map_err(|_| {
                (
                    StatusCode::BAD_REQUEST,
                    Json(json!({
                        "success": false,
                        "message": "Enter a valid disputed amount in KES"
                    })),
                )
            })?;

            if amount <= BigDecimal::from(0) {
                return Err((
                    StatusCode::BAD_REQUEST,
                    Json(json!({
                        "success": false,
                        "message": "Amount must be greater than zero"
                    })),
                ));
            }

            Some(amount)
        }
        _ => None,
    };

    Ok(RequestComplaintSubmitData {
        complainant_name: required(complainant_name, "Complainant name")?,
        complainant_phone: required(complainant_phone, "Complainant phone")?,
        complainant_email: required(complainant_email, "Complainant email")?,
        incident_county: incident_county.filter(|v| !v.trim().is_empty()),
        advocate_name: required(advocate_name, "Advocate name")?,
        law_firm: law_firm.filter(|v| !v.trim().is_empty()),
        lsk_practising_number: lsk_practising_number
            .filter(|v| !v.trim().is_empty()),
        date_of_incident,
        disputed_amount,
        description: required(description, "Description")?,
        documents,
    })
}   

pub async fn submit_complaint(
    State(state): State<AppState>,
    IsAuthenticated{ user_id }: IsAuthenticated,
    mut multipart: Multipart,
) -> Result<Json<Value>, (StatusCode, Json<Value>)>{
    let mut write_conn = state.db.get_write();
    let data = parse_complaint_multipart(multipart).await?;
    let id = Ulid::generate();
    let text = id.to_string();
    let case_reference = format!("ACC-{}", text);

    let complaint_input = json!({
        "complainant_name": &data.complainant_name,
        "complainant_phone": &data.complainant_phone,
        "complainant_email": &data.complainant_email,
        "incident_county": &data.incident_county,
        "advocate_name": &data.advocate_name,
        "law_firm": &data.law_firm,
        "lsk_practising_number": &data.lsk_practising_number,
        "date_of_incident": data.date_of_incident.to_string(),
        "disputed_amount": data.disputed_amount.as_ref().map(|a| format!("KES {}", a.to_string())),
        "description": format!(
        "Incident Date: {}\nDisputed Amount: {}\n\nComplaint Description:\n{}",
        data.date_of_incident,
        data.disputed_amount
            .as_ref()
            .map(|amount| format!("KES {}", amount))
            .unwrap_or_else(|| "Not specified".to_string()),
        data.description
       )
    });

    let mut extracted_documents: Vec<Value> = Vec::new();

    for document in &data.documents {
        let extracted = extract_document(
            document.filename.clone(),
            &document.content_type.clone(),
            document.bytes.clone(),
        ).await
        .map_err(|err|{(
                StatusCode::UNPROCESSABLE_ENTITY,
                Json(json!({
                    "success": false,
                    "message": "Failed to extract document contents",
                    "error": err.to_string()
                })),
            )})?;
        extracted_documents.push(extracted);
    }

    let ai_documents = build_ai_document_context(&extracted_documents);
    let ai_input = json!({
        "complaint": complaint_input,
        "documents": ai_documents,
    });

    let missing_information = check_missing_information(
        &state.ai,
        &ai_input
    ).await
        .map_err(|err|{

            eprintln!("AI missing information failed {err}");
            (
                StatusCode::BAD_GATEWAY,
                Json(json!(
                    {
                    "success": false,
                    "message": "AI missing missing information failed",
                    "error": err.to_string()
                }))
            )})?;
    let is_complete = missing_information["is_complete"]
        .as_bool()
        .unwrap_or(false);

    let missing_required = missing_information["missing_required_information"]
        .as_array()
        .cloned()
        .unwrap_or_default();

    if !is_complete || !missing_required.is_empty(){
        return Err((
                StatusCode::UNPROCESSABLE_ENTITY,
                Json(json!({
                    "success": false,
                    "message": "Complaint contains missing required information",
                    "missing_information": missing_information
                })),
            ));
    }

    let new_complaint = NewComplaint{
        user_id: user_id,
        case_reference,
        complainant_name: data.complainant_name,
        complainant_phone: data.complainant_phone,
        complainant_email: data.complainant_email,
        incident_county: data.incident_county,
        advocate_name: data.advocate_name,
        law_firm: data.law_firm,
        lsk_practising_number: data.lsk_practising_number,
        date_of_incident: data.date_of_incident,
        disputed_amount: data.disputed_amount,
        description: data.description,
    };

    let complaint = diesel::insert_into(crate::schema::complaints::table)
            .values(&new_complaint)
            .get_result::<Complaint>(&mut write_conn)
            .map_err(|err|{(
                    StatusCode::INTERNAL_SERVER_ERROR,
                    Json(json!({
                        "success": false,
                        "message": "failed to create complaint",
                        "error": err.to_string(),
                    }))
                )})?;
    let complaint_id = complaint.complaint_id;
    let mut uploaded_keys: Vec<String> = Vec::new();
    let mut document_records: Vec<NewComplaintDocument> = Vec::new();

    for document in &data.documents{
        let file_id = Uuid::new_v4();
        match state.filestorage.upload_file(
            complaint_id,
            file_id,
            &document.content_type,
            document.bytes.clone()
        ).await {
            Ok(object_key) => {
                uploaded_keys.push(object_key.clone());
                document_records.push(NewComplaintDocument{
                    complaint_id,
                    object_key,
                });
            }

            Err(err) => {
                for key in &uploaded_keys{
                    let _ = state.filestorage.delete_file(key).await;
                }

                let _ = diesel::delete(crate::schema::complaints::table)
                    .filter(crate::schema::complaints::complaint_id.eq(complaint_id))
                    .execute(&mut write_conn);

                return Err((
                        StatusCode::INTERNAL_SERVER_ERROR,
                        Json(json!({
                            "success": false,
                            "message": "Some went wrong uploading complaint document"
                        })),
                    ));
            }
        }
    }
    let new_ai_analysis = NewComplaintAIAnalysis{
        complaint_id,
        task_type: "check missing complaint information".to_string(),
        results: missing_information.clone(),
        status: "completed".to_string(),
    };

    let db_results = write_conn.transaction::<(), diesel::result::Error, _>(|conn|{
        if !document_records.is_empty(){
            diesel::insert_into(crate::schema::complaint_documents::table)
                .values(&document_records)
                .execute(conn)?;
        }

        diesel::insert_into(crate::schema::complaint_ai_analyses::table)
            .values(&new_ai_analysis)
            .execute(conn)?;
        diesel::update(crate::schema::complaints::table)
            .filter(crate::schema::complaints::complaint_id.eq(complaint_id))
            .set(crate::schema::complaints::status.eq(ComplaintStatus::Submitted))
            .execute(conn)?;

        Ok(())
    });

    if let Err(err) = db_results{
        for key in &uploaded_keys{
            let _ = state.filestorage.delete_file(key).await;
        }

        let _ = diesel::delete(crate::schema::complaints::table)
            .filter(crate::schema::complaints::complaint_id.eq(complaint_id))
            .execute(&mut write_conn);

        return Err((
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "success": false,
                    "message": "Something went wrong submitting complaint"
                })),
            ));
    }

    Ok(Json(json!({
        "success": true,
        "message": "Complaint submitted successfully",
        "complaint": {
            "complaint_id": complaint.complaint_id.to_string(),
            "case_reference": complaint.case_reference,
            "status": "Submitted",
        },
        "documents_uploaded": document_records.len(),
        "ai_analysis": missing_information
    })))
}


