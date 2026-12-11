use anyhow::{Context, Result};
use aws_config::BehaviorVersion;
use aws_credential_types::Credentials;
use aws_sdk_s3::{
    primitives::ByteStream,
    config::Region,
    Client
};
use std::env;
use uuid::Uuid;

#[derive(Clone)]
pub struct FileStorage{
    client: Client,
    bucket: String
}

impl FileStorage{
    pub fn new() -> Result<Self>{
        let access_key = env::var("FILEBASE_ACCESS_TOKEN").context("Missing FILEBASE_ACCESS_TOKEN IN .env file")?;
        let secret_key = env::var("FILEBASE_SECRET_KEY").context("Missing FILEBASE_SECRET_KEY In .env file")?;
        let bucket = env::var("FILEBASE_BUCKET").context("FILEBASE_BUCKET is missing in .env")?;
        let endpoint = env::var("FILEBASE_ENDPOINT").context("FILEBASE_ENDPOINT IS missing inside .env file")?;

        let credentials = Credentials::new(
            access_key,
            secret_key,
            None,
            None,
            "filebase",
        );
        let config = aws_sdk_s3::Config::builder()
            .behavior_version(BehaviorVersion::latest())
            .endpoint_url(endpoint)
            .region(Region::new("auto"))
            .credentials_provider(credentials)
            .build();

        let client = Client::from_conf(config);
        Ok(Self{client, bucket})
    }
    pub async fn upload_file(
        &self,
        complaint_id: Uuid,
        file_id: Uuid,
        content_type: &str,
        bytes: Vec<u8>,
    ) -> Result<String>{
        let object_key = format!("complaints/{}/{}/original", complaint_id, file_id);
        self.client
            .put_object()
            .bucket(&self.bucket)
            .key(&object_key)
            .content_type(content_type.to_owned())
            .body(ByteStream::from(bytes))
            .send()
            .await
            .context("Failed to upload file to Filebase")?;

        Ok(object_key)
    }

    pub async fn delete_file(&self, object_key: &str) -> Result<()>{
        self.client
            .delete_object()
            .bucket(&self.bucket)
            .key(object_key)
            .send()
            .await
            .context("Failed to delete document from Filebase")?;

        Ok(())
    }

    pub async fn generate_download_url(
    &self,
    object_key: &str,
    ) -> anyhow::Result<String> {
        let presigned = self
            .client
            .get_object()
            .bucket(&self.bucket)
            .key(object_key)
            .presigned(
                aws_sdk_s3::presigning::PresigningConfig::expires_in(
                    std::time::Duration::from_secs(300),
                )?,
            )
            .await?;

    Ok(presigned.uri().to_string())
}
    pub async fn download_file(
        &self,
        object_key: &str,
    ) -> anyhow::Result<Vec<u8>> {
        let response = self
            .client
            .get_object()
            .bucket(&self.bucket)
            .key(object_key)
            .send()
            .await?;

        let bytes = response.body.collect().await?.into_bytes();

        Ok(bytes.to_vec())
    }
}
