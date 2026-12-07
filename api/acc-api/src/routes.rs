use axum::{
    routing::get,
    Router
};
use crate::{db::DbPools, state::AppState};

pub async fn app_routes()-> Router{
    let db = DbPools::init();
    let state = AppState{
        db
    };

    Router::new()
        .route("/health", get(|| async {"Server is healthy"}))
        .with_state(state)
}
