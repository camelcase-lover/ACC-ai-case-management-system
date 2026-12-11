use  anyhow::{Context, Result, bail};
use reqwest::Client;
use serde_json::{json, Value};

#[derive(Clone)]
pub struct AiClient{
    http: Client,
    endpoint: String,
    model: String,
}

impl AiClient{
    pub fn new(endpoint: String, model: String) -> Self{
        Self{
            http: Client::new(),
            endpoint,
            model,
        }
    }
    pub async fn generate_json(
        &self, 
        system_prompt: &str,
        input: &Value,
    ) -> Result<Value>{
        let response = self.http
            .post(&self.endpoint)
            .json(&json!({
                "model": self.model,
                "messages": [
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": input.to_string()
                }
                ],
                "temperature": 0,
                "response_format": {
                    "type": "json_object"
                },
                "stream": false
            }))
        .send()
        .await
        .context("Failed to connect to ACC model server")?;

        let status = response.status();
        let body: Value = response
            .json()
            .await
            .context("Failed to get the model respomse")?;

        if !status.is_success(){
            bail!("ACC request failed {}", body);
        }

        let content = body["choices"][0]["message"]["content"]
            .as_str()
            .context("ACC model return and empty or invalid response")?;
        let result: Value = serde_json::from_str(content)
            .context("ACC model did not return valid JSON")?;

        Ok(result)
    }
}
