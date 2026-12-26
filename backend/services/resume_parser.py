import pymupdf
import requests
from io import BytesIO

def extract_resume_text(resume_url:str):
    #download pdf from cloudinary
    response=requests.get(resume_url,timeout=30)
    response.raise_for_status()

    pdf_bytes=BytesIO(response.content)
    doc=pymupdf.open(stream=pdf_bytes,filetype="pdf")

    text=""
    for page in doc:
        text+=page.get_text()

    doc.close()
    return text
