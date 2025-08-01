from fpdf import FPDF
from docx import Document
import os
import uuid

EXPORT_DIR = "static/exports"
os.makedirs(EXPORT_DIR, exist_ok=True)

def generate_pdf(data):
    filename = f"employment_{uuid.uuid4().hex}.pdf"
    export_path = os.path.join(EXPORT_DIR, filename)

    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", size=12)

    def write_section(title):
        pdf.set_font("Arial", style='B', size=14)
        pdf.cell(0, 10, title, ln=True)
        pdf.set_font("Arial", size=12)

    write_section("Personal Information")
    personal_keys = ['first_name', 'middle_name', 'last_name', 'address', 'city_country', 'zip_code', 'email', 'mobile', 'skype_id', 'position', 'expected_comp']
    for key in personal_keys:
        value = data.get(key, "")
        pdf.multi_cell(0, 10, f"{key.replace('_', ' ').title()}: {value}")

    write_section("Education")
    education_map = {}
    for k, v in data.items():
        if k.startswith("education["):
            parts = k.split("][")
            idx = int(parts[0].split("[")[1])
            field = parts[1].rstrip("]")
            education_map.setdefault(idx, {})[field] = v
    for idx, entry in sorted(education_map.items()):
        pdf.set_font("Arial", style='B', size=12)
        pdf.cell(0, 10, f"Education #{idx+1}", ln=True)
        pdf.set_font("Arial", size=12)
        for key, value in entry.items():
            pdf.multi_cell(0, 10, f"  {key.title()}: {value}")

    write_section("Employment History")
    job_map = {}
    for k, v in data.items():
        if k.startswith("jobs["):
            parts = k.split("][")
            idx = int(parts[0].split("[")[1])
            field = parts[1].rstrip("]")
            job_map.setdefault(idx, {})[field] = v
    for idx, entry in sorted(job_map.items()):
        pdf.set_font("Arial", style='B', size=12)
        pdf.cell(0, 10, f"Job #{idx+1}", ln=True)
        pdf.set_font("Arial", size=12)
        for key, value in entry.items():
            pdf.multi_cell(0, 10, f"  {key.title().replace('_', ' ')}: {value}")

    write_section("Languages")
    languages = data.get("languages", [])
    if isinstance(languages, str): languages = [languages]
    for lang in languages:
        pdf.cell(0, 10, f"- {lang}", ln=True)

    write_section("Signature")
    pdf.multi_cell(0, 10, f"Initials: {data.get('initials', '')}")
    pdf.multi_cell(0, 10, f"Signature Date: {data.get('signature_date', '')}")

    pdf.output(export_path)
    return export_path

def generate_word(data):
    filename = f"form_{uuid.uuid4().hex}.docx"
    file_path = os.path.join(EXPORT_DIR, filename)

    doc = Document()
    doc.add_heading("Employment Form Submission", 0)

    def write_section(title):
        doc.add_heading(title, level=1)

    write_section("Personal Information")
    personal_keys = ['first_name', 'middle_name', 'last_name', 'address', 'city_country', 'zip_code', 'email', 'mobile', 'skype_id', 'position', 'expected_comp']
    for key in personal_keys:
        value = data.get(key, "")
        doc.add_paragraph(f"{key.replace('_', ' ').title()}: {value}")

    write_section("Education")
    education_map = {}
    for k, v in data.items():
        if k.startswith("education["):
            parts = k.split("][")
            idx = int(parts[0].split("[")[1])
            field = parts[1].rstrip("]")
            education_map.setdefault(idx, {})[field] = v
    for idx, entry in sorted(education_map.items()):
        doc.add_heading(f"Education #{idx+1}", level=2)
        for key, value in entry.items():
            doc.add_paragraph(f"{key.title()}: {value}")

    write_section("Employment History")
    job_map = {}
    for k, v in data.items():
        if k.startswith("jobs["):
            parts = k.split("][")
            idx = int(parts[0].split("[")[1])
            field = parts[1].rstrip("]")
            job_map.setdefault(idx, {})[field] = v
    for idx, entry in sorted(job_map.items()):
        doc.add_heading(f"Job #{idx+1}", level=2)
        for key, value in entry.items():
            doc.add_paragraph(f"{key.title().replace('_', ' ')}: {value}")

    write_section("Languages")
    languages = data.get("languages", [])
    if isinstance(languages, str): languages = [languages]
    for lang in languages:
        doc.add_paragraph(f"- {lang}")

    write_section("Signature")
    doc.add_paragraph(f"Initials: {data.get('initials', '')}")
    doc.add_paragraph(f"Signature Date: {data.get('signature_date', '')}")

    doc.save(file_path)
    return file_path

