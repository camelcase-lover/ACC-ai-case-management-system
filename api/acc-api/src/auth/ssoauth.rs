use crate::data::users_data::{User, Otp, NewUser, SSoAuthRequest, NewOtp, Claims, VerifyOtpRequest};
use axum::{
    http::StatusCode,
    extract::State,
    Json,
};
use std::env;
use serde_json::json;
use crate::state::AppState;
use rand::RngExt;
use diesel::prelude::*;
use sha2::Sha256;
use hmac::{Hmac, Mac};
use chrono::{Duration, DateTime, Utc};
use anyhow::Context;
use hmac::KeyInit;

type HmacSha256 = Hmac<Sha256>;

fn otp_hash(otp: &str) -> anyhow::Result<String>{
    let secret = env::var("HMAC_SECRET").context("HMAC_SECRET IS missing in .env file");
    let mut mac = HmacSha256::new_from_slice(secret?.as_bytes())?;

    mac.update(otp.as_bytes());
    let result = mac.finalize().into_bytes();
    Ok(hex::encode(result))
}

#[axum::debug_handler]
pub async fn send_otp(
    State(state): State<AppState>,
    Json(payload): Json<SSoAuthRequest>,
) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)>{
    let mut read_conn = state.db.get_read();
    let mut write_conn = state.db.get_write();
    let existing_user = crate::schema::users::table
        .filter(crate::schema::users::phone.eq(payload.phone.clone()))
        .first::<User>(&mut read_conn)
        .optional()
        .map_err(|err|{
            eprintln!("Something went wrong {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Something went wrong, try again later",
                }))
            )})?;

    let user = match existing_user{
        Some(user) => user,
        None => {
            let new_user = NewUser{
                phone: payload.phone.clone(),
            };
            diesel::insert_into(crate::schema::users::table)
                .values(&new_user)
                .get_result::<User>(&mut write_conn)
                .map_err(|err|{
                    eprintln!("Something went wrong, {err}");
                    (
                        StatusCode::INTERNAL_SERVER_ERROR,
                        Json(json!({
                            "error": "Server error, try again later."
                        }))
                    )
                })?
        }
    };

    let otp: i32 = {
        let mut rng = rand::rng();
        rng.random_range(111111..999999)
    };
    let mins: DateTime<Utc> = Utc::now() + Duration::minutes(10);

    let hash = otp_hash(&otp.to_string())
        .map_err(|err|{
            eprintln!("Failed to hash otp {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Something went wrong internally, try again later."
                }))
            )
        })?;

    let new_otp = NewOtp{
        user_id: user.user_id,
        otp_hash: hash,
        expires_at: mins,
    };

    diesel::insert_into(crate::schema::otps::table)
        .values(&new_otp)
        .execute(&mut write_conn)
        .map_err(|err|{
            eprintln!("Something went wrong inserting otp in otps table {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Something went wrong"
                }))
            )
        })?;

    let otp_message = format!("*{}* is your verification code.For your security do not share tht code with anyone. It expires in *10 minutes*.", otp);
    state.whatsapp.send_text(
        &payload.phone,
        &otp_message,
    ).await
    .map_err(|err|{
        eprintln!("Could not send otp {err}");
        (
            StatusCode::BAD_GATEWAY,
            Json(json!({
                "error": "Fialed to send otp, check it your number exists in whatsapp"
            }))
        )
    })?;
    Ok(Json(json!({
        "message": "Otp was send successfully, do not spam."
    })))
}

fn verify_otp(
    otp: &str,
    stored_hash: &str
) -> anyhow::Result<bool>{
    let secret = env::var("HMAC_SECRET").context("HMAC_SECRET is missing in .env");
    let stored_bytes = hex::decode(stored_hash)?;
    let mut mac = HmacSha256::new_from_slice(secret?.as_bytes())?;
    mac.update(otp.as_bytes());
    Ok(mac.verify_slice(&stored_bytes).is_ok())
}

pub async fn authenticate(
    State(state): State<AppState>,
    Json(payload): Json<VerifyOtpRequest>
) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)>{
    let mut read_conn = state.db.get_read();
    let mut write_conn = state.db.get_write();

    let user = crate::schema::users::table
        .filter(crate::schema::users::phone.eq(payload.phone))
        .first::<User>(&mut read_conn)
        .map_err(|err|{
            eprintln!("Failed user look up {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Oops! Something went wrong"
                }))
            )
        })?;

    let otp_record = crate::schema::otps::table
        .filter(crate::schema::otps::user_id.eq(user.user_id))
        .filter(crate::schema::otps::used.eq(false))
        .filter(crate::schema::otps::expires_at.gt(Utc::now()))
        .order(crate::schema::otps::created_at.desc())
        .first::<Otp>(&mut read_conn)
        .map_err(|err|{
            eprintln!("Error finding the otp {err}");
            (
                StatusCode::BAD_REQUEST,
                Json(json!({
                    "error": "OTP is invalid or has expired. Please request new OTP."
                }))
            )
        })?;

    let is_valid = verify_otp(&payload.otp, &otp_record.otp_hash)
        .map_err(|err|{
            eprintln!("OTP verification failed {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Something went wrong, try again later."
                }))
            )
        })?;

    if !is_valid{
        return Err((
                StatusCode::UNAUTHORIZED,
                Json(json!({
                    "error": "Invalid or expired OTP"
                }))
            ));
    }

    diesel::update(crate::schema::otps::table)
        .filter(crate::schema::otps::id.eq(otp_record.id))
        .set(crate::schema::otps::used.eq(true))
        .execute(&mut write_conn)
        .map_err(|err|{
            eprintln!("Could not update the otp to used {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({
                    "error": "Something went wrong, try again"
                }))
            )
        })?;

    let claim = Claims{
        sub: user.user_id.to_string(),
        role: user.role,
        exp: (Utc::now() + Duration::hours(24)).timestamp() as usize,
    };

    let jwt_secret = env::var("JWT_SECRET").expect("JWT_SECRET is missing in .env");

    let encoding_key = jsonwebtoken::EncodingKey::from_secret(
        jwt_secret.as_bytes()
    ).map_err(|err|{
        eprintln!("Failed to create an encoding key {err}");
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({
                "error": "Failed to authenticate user"
            }))
        )
    })?;

    let token = jsonwebtoken::encode(
        &jsonwebtoken::Header::default(),
        &claim,
        &encoding_key,
    ).map_err(|err|{
        eprintln!("JWT generation failed {err}");
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({
                "error": "Failed to authenticate user"
            }))
        )
    })?;

    Ok(Json(json!({
        "message": "Logged in successfully",
        "token": token
    })))

}

