use crate::db::DbPools;
use crate::utils::utils::FileStorage;
use crate::model_handlers::ai_client::AiClient;
use crate::utils::wautils::WhatsappClient;

#[derive(Clone)]
pub struct AppState {
    pub db: DbPools,
    pub filestorage: FileStorage,
    pub ai: AiClient,
    pub whatsapp: WhatsappClient
}
