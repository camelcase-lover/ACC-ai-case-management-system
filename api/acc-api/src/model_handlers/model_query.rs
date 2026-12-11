use anyhow::Result;
use serde_json::{Value, json};
use crate::model_handlers::ai_client::AiClient;

pub async fn classify_complaint(
    ai: &AiClient,
    input: &Value,
) -> Result<Value> {
    let prompt = r#"
You are a complaint classification assistant supporting
an anti-corruption case management system.

Analyze the complaint and identify the primary nature
of the allegation.

Identify:
- Primary complaint category.
- Secondary categories, where applicable.
- Main allegation.
- Relevant public institutions or organizations.
- Persons or entities mentioned.
- Reason for the classification.
- Confidence level.

IMPORTANT RULES:

1. Classify based only on information supplied in the complaint
   and extracted documents.
2. Do not invent allegations, persons, organizations or facts.
3. Do not assume that a person or organization is guilty.
4. Do not make legal conclusions.
5. If information is insufficient, use "undetermined"
   as the primary category.
6. Distinguish allegations from established document contents.
7. Do not infer corruption merely because a financial transaction
   or disagreement is mentioned.
8. Classification must not determine whether a complaint
   should be accepted or rejected.

Return valid JSON with this exact structure:
{
  "primary_category": "string",
  "secondary_categories": ["string"],
  "main_allegation": "string",
  "institutions": ["string"],
  "entities": ["string"],
  "classification_reason": "string",
  "confidence": "low",
  "requires_officer_review": true
}

Ensure the JSON is valid and contains all seven fields.
"#;

    ai.generate_json(prompt, input).await
}


pub async fn check_missing_information(
    ai: &AiClient,
    complaint: &Value,
) -> Result<Value> {
    let prompt = r#"
You are an AI assistant supporting an anti-corruption
case management system.

Your task is to review complaint intake information and
identify genuinely missing information.

IMPORTANT INSTRUCTIONS:

1. The complaint object contains information submitted
   directly by the complainant.

2. Check the complaint object before identifying missing
   information.

3. A non-empty date_of_incident is already provided.
   Do not ask the complainant to provide it again.
   Dates in YYYY-MM-DD format are valid dates if they
   are supplied in that field.

4. A non-null, non-empty disputed_amount is already
   provided. Do not classify it as missing or unclear.

5. The disputed_amount represents the amount claimed
   by the complainant, not necessarily the amount
   appearing in supporting documents.

6. Differences between complaint information and
   supporting documents must not be classified as
   missing required information. They should be
   investigated separately by the evidence discrepancy
   analysis task.

7. Do not classify a field as unclear merely because
   supporting documents do not confirm it.

8. Only report information as missing when it is
   genuinely absent, null, or empty.

9. Missing supporting evidence must be reported
   separately from missing mandatory intake information.

10. If all mandatory intake fields are populated,
    set is_complete to true.

11. Do not determine guilt or innocence.
    Do not make legal conclusions.
    Use only supplied information.

Return valid JSON with exactly this structure:

{
  "missing_required_information": [],
  "missing_supporting_evidence": [],
  "unclear_information": [],
  "recommended_questions": [],
  "is_complete": true
}

Ensure all five fields are present.
"#;

    ai.generate_json(prompt, complaint).await
}

pub async fn extract_financial_data(
    ai: &AiClient,
    documents: &Value,
) -> Result<Value> {
    let prompt = r#"
You are a financial information extraction assistant
for an anti-corruption case management system.

Extract financial information explicitly present
in the supplied documents.

Identify:
- Amounts and currencies.
- Transaction dates.
- Payment references.
- Account or transaction references when present.
- Payer and recipient names.
- Type of financial activity.
- Source document and page number for each finding.

IMPORTANT RULES:

1. Extract only financial information explicitly supported
   by the supplied documents.
2. Do not treat a quoted amount, disputed amount, estimate,
   or requested payment as a completed transaction.
3. Distinguish payments made, payments received, amounts
   demanded, amounts claimed and amounts disputed.
4. Do not assume that two amounts refer to the same transaction.
5. Preserve the original amount and currency exactly as documented.
6. Do not calculate or assume undocumented transactions.
7. If a value is unavailable, use null.
8. Include the source document and page number whenever available.
9. Do not invent transaction references or party names.

Return valid JSON with this exact structure:
{
  "transactions": [
    {
      "amount": "string or null",
      "currency": "string or null",
      "transaction_date": "string or null",
      "reference": "string or null",
      "payer": "string or null",
      "recipient": "string or null",
      "transaction_type": "string",
      "source_document": "string or null",
      "page_number": 1
    }
  ],
  "total_transactions_found": 0,
  "notes": ["string"]
}

Ensure the JSON is valid and contains all three fields.
"#;

    ai.generate_json(prompt, documents).await
}


pub async fn check_evidence_discrepancies(
    ai: &AiClient,
    input: &Value,
) -> Result<Value> {
    let prompt = r#"
You are an evidence review assistant for an anti-corruption
case management system.

Compare the complaint details with the extracted document contents.

Identify:
- Conflicting names.
- Conflicting dates.
- Conflicting financial amounts or currencies.
- Conflicting transaction references.
- Statements that are not supported by submitted documents.

IMPORTANT RULES:

1. Treat the complaint submission as the complainant's account
   of the incident, not independently verified evidence.

2. Compare information only where the sources refer to the
   same person, transaction, event or subject.

3. A difference between two amounts is not automatically
   a discrepancy. Establish whether the amounts refer to
   the same transaction or financial obligation.

4. Distinguish direct contradictions from information that
   is simply absent from the documents.

5. Do not classify missing supporting evidence as a contradiction.

6. For every discrepancy, explain the conflicting information
   and identify its sources.

7. Include the source document and page number whenever available.

8. Do not interpret discrepancies as proof of fraud,
   corruption or wrongdoing.

9. Do not invent evidence or conclusions.

10. If no discrepancies are found, return an empty array.

Return valid JSON with this exact structure:
{
  "discrepancies": [
    {
      "type": "string",
      "severity": "low",
      "complaint_information": "string",
      "document_information": "string",
      "source_document": "string",
      "page_number": 1,
      "explanation": "string"
    }
  ],
  "total_discrepancies": 0
}

The severity must be low, medium or high and must describe
the significance of the information conflict, not the likelihood
of wrongdoing.

Ensure the JSON is valid and contains both fields.
"#;

    ai.generate_json(prompt, input).await
}



pub async fn generate_investigation_summary(
    ai: &AiClient,
    input: &Value,
) -> Result<Value> {
    let prompt = r#"
You are an investigation support assistant for an
anti-corruption case management system.

Prepare a factual and structured summary based on the
complaint, extracted documents and available AI analysis results.

Include:
- Background of the complaint.
- Main allegations.
- Parties mentioned.
- Financial information identified.
- Evidence submitted.
- Missing information.
- Evidence discrepancies.
- Issues requiring further investigation.

IMPORTANT RULES:

1. Use only information supplied in the input.
2. Clearly distinguish complainant allegations from information
   explicitly recorded in submitted documents.
3. Never describe an allegation as a verified fact.
4. Incorporate missing information, financial findings and
   evidence discrepancies when those results are supplied.
5. Do not independently invent findings or resolve conflicting
   information.
6. Where sources disagree, explain the disagreement and
   identify the relevant sources.
7. Do not determine guilt or innocence.
8. Do not make legal conclusions.
9. Do not recommend automatic dismissal or approval of a complaint.
10. The summary must remain neutral and require officer review.

Return valid JSON with this exact structure:
{
  "background": "string",
  "allegations": ["string"],
  "parties": ["string"],
  "financial_information": ["string"],
  "evidence_submitted": ["string"],
  "missing_information": ["string"],
  "discrepancies": ["string"],
  "investigation_areas": ["string"],
  "disclaimer": "This summary is AI-generated and requires officer review."
}

Ensure the JSON is valid and contains all nine fields.
"#;

    ai.generate_json(prompt, input).await
}

pub fn build_ai_document_context(documents: &[Value]) -> Value {
    let compact_documents: Vec<Value> = documents
        .iter()
        .map(|document| {
            let pages: Vec<Value> = document["pages"]
                .as_array()
                .map(|pages| {
                    pages.iter()
                        .map(|page| {
                            json!({
                                "page_number": page["page_number"],
                                "text": page["text"]
                            })
                        })
                        .collect()
                })
                .unwrap_or_default();

            json!({
                "filename": document["filename"],
                "document_type": document["document_type"],
                "page_count": document["page_count"],
                "pages": pages
            })
        })
        .collect();

    json!({
        "documents": compact_documents
    })
}
