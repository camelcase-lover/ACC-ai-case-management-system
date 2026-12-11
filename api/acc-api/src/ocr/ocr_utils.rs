use anyhow::{Result, Context};
use std::path::Path;
use tesseract::Tesseract;
use imageproc::contrast::{otsu_level, threshold_mut, ThresholdType};
use image::{GrayImage, ImageReader};
use regex::Regex;
use std::io::Write;

fn process_image(image_path: &Path) -> Result<GrayImage>{
    let image = ImageReader::open(image_path)?.decode()?;
    let mut gray_image = image.to_luma8();
    let threshold = otsu_level(&gray_image);
    threshold_mut(&mut gray_image, threshold, ThresholdType::Binary);
    Ok(gray_image)
}

pub fn get_text(image_path: &Path) -> Result<String>{
    let mut ocr = Tesseract::new(None, Some("eng+swa"))?;
    let gray_image = process_image(image_path)?;

    let temp_file = tempfile::Builder::new()
        .prefix("acc-ocr-")
        .suffix(".png")
        .tempfile()?;

    gray_image.save(temp_file.path())?;

    let temp_path = temp_file
        .path()
        .to_str()
        .context("Invalid temporary file path")?;

    ocr = ocr.set_image(temp_path)?;
    let text = ocr.get_text()?;

    Ok(text)
}
pub fn get_text_from_bytes(bytes: &[u8], extension: &str) -> Result<String>{
    let mut temp_file = tempfile::Builder::new()
        .prefix("acc-upload-")
        .suffix(extension)
        .tempfile()?;
    temp_file.write_all(bytes)?;
    get_text(temp_file.path())
}

pub fn extract_links(text: &str) -> Vec<String>{
    let re = Regex::new(r"(https?://\S+)").unwrap();
    re.find_iter(text)
        .map(|mat| mat.as_str().to_string())
        .collect()
}
