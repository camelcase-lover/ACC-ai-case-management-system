// @generated automatically by Diesel CLI.

pub mod sql_types {
    #[derive(diesel::query_builder::QueryId, Clone, diesel::sql_types::SqlType)]
    #[diesel(postgres_type(name = "complaint_status"))]
    pub struct ComplaintStatus;

    #[derive(diesel::query_builder::QueryId, Clone, diesel::sql_types::SqlType)]
    #[diesel(postgres_type(name = "user_roles"))]
    pub struct UserRoles;
}

diesel::table! {
    complaint_ai_analyses (id) {
        id -> Uuid,
        complaint_id -> Uuid,
        #[max_length = 50]
        task_type -> Varchar,
        #[max_length = 10]
        model -> Varchar,
        results -> Jsonb,
        #[max_length = 20]
        status -> Varchar,
        created_at -> Timestamptz,
    }
}

diesel::table! {
    complaint_documents (id) {
        id -> Uuid,
        complaint_id -> Uuid,
        object_key -> Text,
        created_at -> Timestamptz,
    }
}

diesel::table! {
    use diesel::sql_types::*;
    use super::sql_types::ComplaintStatus;

    complaints (complaint_id) {
        complaint_id -> Uuid,
        user_id -> Uuid,
        #[max_length = 100]
        case_reference -> Varchar,
        #[max_length = 255]
        complainant_name -> Varchar,
        #[max_length = 13]
        complainant_phone -> Varchar,
        #[max_length = 50]
        complainant_email -> Varchar,
        #[max_length = 20]
        incident_county -> Nullable<Varchar>,
        #[max_length = 255]
        advocate_name -> Varchar,
        #[max_length = 255]
        law_firm -> Nullable<Varchar>,
        #[max_length = 100]
        lsk_practising_number -> Nullable<Varchar>,
        date_of_incident -> Date,
        disputed_amount -> Nullable<Numeric>,
        #[max_length = 3]
        currency -> Bpchar,
        description -> Text,
        status -> ComplaintStatus,
        created_at -> Timestamptz,
    }
}

diesel::table! {
    otps (id) {
        id -> Uuid,
        user_id -> Uuid,
        #[max_length = 100]
        otp_hash -> Varchar,
        expires_at -> Timestamptz,
        attemps -> Int2,
        created_at -> Timestamptz,
        used -> Bool,
    }
}

diesel::table! {
    use diesel::sql_types::*;
    use super::sql_types::UserRoles;

    users (user_id) {
        user_id -> Uuid,
        #[max_length = 13]
        phone -> Varchar,
        role -> UserRoles,
        created_at -> Timestamptz,
    }
}

diesel::joinable!(complaint_ai_analyses -> complaints (complaint_id));
diesel::joinable!(complaint_documents -> complaints (complaint_id));
diesel::joinable!(complaints -> users (user_id));
diesel::joinable!(otps -> users (user_id));

diesel::allow_tables_to_appear_in_same_query!(
    complaint_ai_analyses,
    complaint_documents,
    complaints,
    otps,
    users,
);
