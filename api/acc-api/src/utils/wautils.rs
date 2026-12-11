use reqwest::Client;
use anyhow::{Context, Result, bail};
use serde::{Deserialize, Serialize};

#[derive(Clone)]
pub struct WhatsappClient{
    client: Client,
    base_url: String,
}

#[derive(Serialize)]
pub struct SendTextReqeust{
    to: String,
    content: String,
}

impl WhatsappClient{
    pub fn new(base_url: String) -> Self{
        Self{
            client: Client::new(),
            base_url,
        }
    }
    pub async fn send_text(
        &self,
        to: &str,
        content: &str,
    ) -> Result<()>{
        let response = self.client
            .post(format!("{}/messages/sendText", self.base_url.trim_end_matches('/')))
            .json(&SendTextReqeust{
                to: to.to_string(),
                content: content.to_string(),
            })
        .send()
        .await
        .context("Failed to connect to whataspp api")?;

        let status = response.status();
        if !status.is_success(){
            bail!("Message not send");
        }

        Ok(())
    }
}
