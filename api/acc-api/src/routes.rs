use axum::{
    routing::{get, post, patch, delete},
    Router,
    http::{
        header::{AUTHORIZATION, CONTENT_TYPE},
        HeaderValue, Method,
    },
};

use tower_http::cors::CorsLayer;
use crate::{
    db::DbPools, 
    utils::utils::FileStorage, 
    state::AppState,
    model_handlers::ai_client::AiClient,
    utils::wautils::WhatsappClient,
};
use crate::handlers::submit_complaint::submit_complaint;
use crate::handlers::list::{list_complaints, list_ai_evals, list_active_complaints};
use crate::handlers::eval::evaluate;
use crate::auth::ssoauth::{send_otp, authenticate};
use crate::handlers::update::update_complaint_status;

pub async fn app_routes()-> Router{
    let db = DbPools::init();
    let filestorage = FileStorage::new();
    let ai = AiClient::new(
        "http://127.0.0.1:8080/v1/chat/completions".to_string(),
        "Acc1-4b".to_string(),
    );

    let base_url = std::env::var("WHATSAPP_URL").expect("WHATSAPP_URL is missing in .env file");

    let whatsapp = WhatsappClient::new(base_url);
    let state = AppState{
        db,
        filestorage: filestorage.expect("Could not start filestore connection"),
        ai,
        whatsapp,
    };

    let cors = CorsLayer::new()
        .allow_origin("http://localhost:5173".parse::<HeaderValue>().unwrap())
        .allow_methods([Method::GET, Method::POST, Method::PATCH, Method::DELETE])
        .allow_headers([AUTHORIZATION, CONTENT_TYPE])
        .allow_credentials(true);

    Router::new()
        .route("/health", get(|| async {"Server is healthy"}))
        .route("/v1/sendOtp", post(send_otp))
        .route("/v1/authenticate", post(authenticate))
        .route("/v1/submit/complaint", post(submit_complaint))
        .route("/v1/list/complaints", get(list_complaints))
        .route("/v1/eval/{complaint_id}", post(evaluate))
        .route("/v1/list/ai/evals/{complaint_id}", get(list_ai_evals))
        .route("/v1/list/active/complaints", get(list_active_complaints))
        .route("/v1/update/complaint/status/{complaint_id}", patch(update_complaint_status))
        .with_state(state)
        .layer(cors)
}
