use uuid::Uuid;
use chrono::{DateTime, Utc, NaiveDate};
use diesel::prelude::*;
use serde::{Deserialize, Serialize};
use diesel::deserialize::{self, FromSql};
use diesel::{AsExpression, FromSqlRow};
use diesel::pg::{Pg, PgValue};
use diesel::serialize::{self, IsNull, Output, ToSql};
use std::io::Write;
use bigdecima::BigDecimal;
use serde_json::Value;

#[derive(Debug, Clone, Copy, PartialEq, Eq, AsExpression, FromSqlRow, Serialize, Deserialize)]
#[diesel(sql_type = crate::schema::sql_types::ComplaintStatus)]
pub enum ComplaintStatus{
    Draft,
    Submitted,
    UnderReview,
    AdditionalInformationRequired,
    Investigation,
    Resolved,
    Closed,
}

impl FromSql<crate::schema::sql_types::ComplaintStatus, Pg> for ComplaintStatus{
    fn from_sql(value: PgValue<'_>) -> deserialize::Result<Self>{
        match value.as_bytes() as &[u8] {
            b"draft" => Ok(ComplaintStatus::Draft),
            b"submitted" => Ok(ComplaintStatus::Submitted),
            b"additional_information_required" => Ok(ComplaintStatus::AdditionalInformationRequired),
            b"investigation" => Ok(ComplaintStatus::Investigation),
            b"resolved" => Ok(ComplaintStatus::Resolved),
            b"closed" => Ok(ComplaintStatus::Closed),
            _ => Err("Unrecognized complaiont status".into()),
        }
    }
}

impl ToSql<crate::schema::sql_types::ComplaintStatus, Pg> for ComplaintStatus{
    fn to_sql<'b>(&'b self, out: &mut Output<'b, '_, Pg>) -> serialize::Result{
        match *self{
            ComplaintStatus::Draft => out.write_all(b"draft")?,
            ComplaintStatus::Submitted => out.write_all(b"submitted")?,
            ComplaintStatus::AdditionalInformationRequired => out.write_all(b"additional_information_required")?,
            ComplaintStatus::Investigation => out.write_all(b"investigation")?,
            ComplaintStatus::Resolved => out.write_all(b"resolved")?,
            ComplaintStatus::Closed => out.write_all(b"closed")?,
        }
        Ok(IsNull::No)
    }
}

#[derive(Queryable, Selectable)]
#[diesel(table_name = crate::schema::complaints)]
pub struct Complaint{
    pub complaint_id: Uuid,
    pub user_id: Uuid,
    pub case_reference: String,
    pub complainant_name: String,
    pub complainant_phone: String,
    pub complainant_email: String,
    pub incident_county: Option<String>,
    pub advocate_name: String,
    pub law_firm: Option<String>,
    pub lsk_practising_number: Option<String>,
    pub date_of_incident: NaiveDate,
    pub disputed_amount: Option<BigDecimal>,
    pub currency: String,
    pub desciption: String,
    pub status: ComplaintStatus,
    pub created_at: DateTime<Utc>
}

#[derive(Queryable, Selectable)]
#[diesel(table_name = crate::schema::complaint_documents)]
pub struct ComplaintDocument{
    pub id: Uuid,
    pub complaint_id: Uuid,
    pub object_key: String,
    pub created_at: DateTime<Utc>
}

#[derive(Queryable, Selectable)]
#[diesel(table_name = crate::schema::complaint_ai_analyses)]
pub struct ComplaintAIAnalysis{
    pub id: Uuid,
    pub complaint_id: Uuid,
    pub task_type: String,
    pub model: String,
    pub results: Value,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

