mod routes;
mod db;
mod state;
use tokio::net::TcpListener;
use crate::routes::app_routes;

#[tokio::main]
async fn main() {
    let address = "127.0.0.1:41289";
    let app = app_routes().await;
    let listener = TcpListener::bind(&address).await.unwrap();
    println!("Server running on http://{}", &address);
    axum::serve(listener, app).await.unwrap();
}
