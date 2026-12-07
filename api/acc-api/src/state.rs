use crate::db::DbPools;

#[derive(Clone)]
pub struct AppState {
    pub db: DbPools

}
