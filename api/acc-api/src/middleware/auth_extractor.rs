use axum::{
    extract::FromRequestParts,
    http::{header::AUTHORIZATION, request::Parts, StatusCode},
};

use jsonwebtoken::{decode, DecodingKey, Validation};
use std::env;
use uuid::Uuid;

use crate::data::users_data::Claims;

pub struct IsAuthenticated {
    pub user_id: Uuid,
}

impl<S> FromRequestParts<S> for IsAuthenticated
where
    S: Send + Sync,
{
    type Rejection = StatusCode;

    async fn from_request_parts(
        parts: &mut Parts,
        _state: &S,
    ) -> Result<Self, Self::Rejection> {

        let auth_header = parts
            .headers
            .get(AUTHORIZATION)
            .and_then(|header| header.to_str().ok())
            .ok_or(StatusCode::UNAUTHORIZED)?;

        let token = auth_header
            .strip_prefix("Bearer ")
            .ok_or(StatusCode::UNAUTHORIZED)?;

        let jwt_secret = env::var("JWT_SECRET")
            .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

        let decoding_key = DecodingKey::from_secret(jwt_secret.as_bytes())
            .map_err(|err| {
                eprintln!("Failed to create decoding key: {err}");
                StatusCode::INTERNAL_SERVER_ERROR
            })?;

        let token_data = decode::<Claims>(
            token,
            &decoding_key,
            &Validation::default(),
        )
        .map_err(|_| StatusCode::UNAUTHORIZED)?;

        let user_id = Uuid::parse_str(&token_data.claims.sub)
            .map_err(|_| StatusCode::UNAUTHORIZED)?;

        Ok(Self { user_id })
    }
}

