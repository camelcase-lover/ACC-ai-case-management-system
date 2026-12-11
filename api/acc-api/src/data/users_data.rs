use uuid::Uuid;
use chrono::{DateTime, Utc};
use diesel::prelude::*;
use serde::{Deserialize, Serialize};
use diesel::deserialize::{self, FromSql};
use diesel::{AsExpression, FromSqlRow};
use diesel::pg::{Pg, PgValue};
use diesel::serialize::{self, IsNull, Output, ToSql};
use std::io::Write;

#[derive(Debug, Clone, Copy, PartialEq, Eq, AsExpression, FromSqlRow, Serialize, Deserialize)]
#[diesel(sql_type = crate::schema::sql_types::UserRoles)]
pub enum UserRoles{
    User,
    Admin,
    Officer,
}

impl FromSql<crate::schema::sql_types::UserRoles, Pg> for UserRoles{
    fn from_sql(value: PgValue<'_>) -> deserialize::Result<Self>{
        match value.as_bytes() as &[u8] {
            b"user" => Ok(UserRoles::User),
            b"admin" => Ok(UserRoles::Admin),
            b"officer" => Ok(UserRoles::Officer),
            _ => Err("Unrecognized user role".into()),
        }
    }
}

impl ToSql<crate::schema::sql_types::UserRoles, Pg> for UserRoles{
    fn to_sql<'b>(&'b self, out: &mut Output<'b, '_, Pg>) -> serialize::Result{
        match *self{
            UserRoles::User => out.write_all(b"user")?,
            UserRoles::Admin => out.write_all(b"admin")?,
            UserRoles::Officer => out.write_all(b"officer")?,
        }
        Ok(IsNull::No)
    }
}

#[derive(Queryable, Selectable)]
#[diesel(table_name = crate::schema::users)]
pub struct User{
    pub user_id: Uuid,
    pub phone: String,
    pub role: UserRoles,
    pub created_at: DateTime<Utc>,
}

#[derive(Queryable, Selectable)]
#[diesel(table_name = crate::schema::otps)]
pub struct Otp{
    pub id: Uuid,
    pub user_id: Uuid,
    pub otp_hash: String,
    pub expires_at: DateTime<Utc>,
    pub attemps: i16,
    pub created_at: DateTime<Utc>,
    pub used: bool,
}

#[derive(Insertable)]
#[diesel(table_name = crate::schema::users)]
pub struct NewUser{
    pub phone: String,
}

#[derive(Deserialize)]
pub struct SSoAuthRequest{
    pub phone: String,
}

#[derive(Insertable)]
#[diesel(table_name = crate::schema::otps)]
pub struct NewOtp{
    pub user_id: Uuid,
    pub otp_hash: String,
    pub expires_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Claims{
    pub sub: String,
    pub role: UserRoles,
    pub exp: usize,
}
#[derive(Deserialize)]
pub struct VerifyOtpRequest{
    pub phone: String,
    pub otp: String,
}
