use anyhow::{bail, Context};
use pdf_oxide::PdfDocument;
use serde_json::{json, Value};
use crate::ocr::ocr_utils::get_text_from_bytes;

const MAX_PDF_SIZE: usize = 25 * 1024 * 1024;
const MAX_PDF_PAGES: usize = 100;

pub async fn extract_pdf_to_json(
    filename: String,
    bytes: Vec<u8>,
) -> anyhow::Result<Value>{
    tokio::task::spawn_blocking(move|| {
        extract_pdf_blocking(filename, bytes)
    })
    .await
    .context("PDF extraction worker failed")?
}

fn extract_pdf_blocking(
    filename: String,
    bytes: Vec<u8>,
) -> anyhow::Result<Value>{
    if bytes.is_empty(){
        bail!("PDF file is empty");
    }

    if bytes.len() > MAX_PDF_SIZE {
        bail!("Make sure the pdf is less than 25 MB");
    }

    let mut pdf = PdfDocument::from_bytes(bytes)
        .context("Failed to open PDF")?;
    let page_count = pdf.page_count()?;

    if page_count == 0{
        bail!("PDF contains no pages");
    }

    if page_count > MAX_PDF_PAGES {
        bail!("Make sure the pdf is less than 100 pages");
    }

    let mut pages = Vec::with_capacity(page_count);
    for page_index in 0..page_count{
        let structured = pdf
            .extract_structured(page_index)
            .with_context(|| {
                format!("Failed to extract page {}", page_index + 1)
            })?;

        let page_text = structured
            .regions
            .iter()
            .map(|region| region.text.trim())
            .filter(|text| !text.is_empty())
            .collect::<Vec<_>>()
            .join("\n\n");

        let regions = serde_json::to_value(&structured.regions)?;

        let extracted_tables = pdf
            .extract_tables(page_index)
            .with_context(|| {
                format!("Failed to extract tables from page {}", page_index + 1)
            })?;

        let tables: Vec<Value> = extracted_tables
            .iter()
            .map(|table|{
                let rows: Vec<Value> = table
                    .rows
                    .iter()
                    .map(|row| {
                        let cells: Vec<Value> = row
                            .cells
                            .iter()
                            .map(|cell|{
                                json!({
                                    "text": cell.text,
                                    "is_header": cell.is_header,
                                    "rowspan": cell.rowspan,
                                    "colspan": cell.colspan,
                                    "bbox": cell.bbox
                                })
                            })
                        .collect();
                        json!({
                            "is_header": row.is_header,
                            "cells": cells
                        })
                    })
                .collect();

                json!({
                    "has_header": table.has_header,
                    "is_real_grid": table.is_real_grid(),
                    "column_count": table.col_count,
                    "bbox": table.bbox,
                    "rows": rows
                })
            })
        .collect();

        pages.push(json!({
            "page_number": page_index + 1,
            "page_width": structured.page_width,
            "page_height": structured.page_height,
            "text": page_text,
            "regions": regions,
            "tables": tables
        }));
    }

    let full_text = pages
        .iter()
        .filter_map(|page| page["text"].as_str())
        .filter(|text| !text.is_empty())
        .collect::<Vec<_>>()
        .join("\n\n");

    Ok(json!({
        "filename": filename,
        "document_type": "pdf",
        "page_count": page_count,
        "extraction_status": "completed",
        "full_text": full_text,
        "pages": pages
    }))
}
async fn extract_image(
    filename: String,
    bytes: Vec<u8>,
    extention: &'static str,
) -> anyhow::Result<serde_json::Value>{
    let text = tokio::task::spawn_blocking(move || {
        get_text_from_bytes(&bytes, extention)
    })
    .await??;
    Ok(json!({
        "filename": filename,
        "document_type": "image",
        "extraction_status": "completed",
        "full_text": text,
        "pages": [{
            "page_number": 1,
            "text": text
        }]
    }))
}

pub async fn extract_document(
    filename: String,
    content_type: &str,
    bytes: Vec<u8>
) -> anyhow::Result<serde_json::Value>{
    match  content_type {
        "application/pdf" => {
            extract_pdf_to_json(filename, bytes).await
        }

        "image/jpeg" => extract_image(filename, bytes, ".jpg").await,
        "image/png" => extract_image(filename, bytes, ".png").await,
        "image/webp" => extract_image(filename, bytes, ".webp").await,
        _ => bail!("Unsupported document format"),
    }
}
