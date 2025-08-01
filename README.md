# 📄 Employment Application Form (Tradeview Ltd.)

This is a dynamic, multi-step employment application form for **any company.** It collects personal information, education history, employment background, language skills, and a final declaration. The form is designed with validation, section-based feedback, and dynamic field expansion.

---

## ✨ Features

- ✅ Section-by-section accordion UI (Bootstrap 5)
- ✅ Real-time validation and visual completion indicators
- ✅ Dynamic addition of:
  - Education entries
  - Employment entries
- ✅ Flatpickr for intuitive employment date ranges
- ✅ Export options: PDF or Word
- ✅ AJAX submission with success/error feedback
- ✅ Language checkbox support (15+ global languages)
- ✅ Preface instructions for applicants

---

## 📁 File Structure

```
├── app.py                  # Flask backend (if applicable)
├── static/
│   └── js/
│       └── form.js         # JS logic for form interaction and submission
├── utils/
│   └── export.py           # Logic to export filled form to PDF and Word
│       └── form.js         # JS logic for form interaction and submission
├── templates/
│   └── form.html           # Main form UI (uses Bootstrap + Flatpickr)
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/edouardkombo/employment-form.git
cd employment-form
```

### 2. Install Python dependencies (if using Flask)

```bash
pip install flask python-docx weasyprint
```

> You may also need:
> ```bash
> sudo apt install libpango1.0-dev libffi-dev libssl-dev libxml2 libxslt1-dev
> ```

### 3. Run the app (Flask backend example)

```bash
export FLASK_APP=app.py
flask run
```

### 4. Access the form

Visit: [http://localhost:5000](http://localhost:5000)

---

## 🧠 Developer Notes

- **Dynamic Fields:** Education and Job sections support multiple entries.
- **Icons:** Each accordion section header displays a tick (✔) when complete, and a warning (⚠) when incomplete.
- **Flatpickr:** Used for clean employment date range selection (`Y-m-d` format).
- **Export:** Once submitted, users can generate a PDF or Word doc with their filled data.

---

## 🛠️ Customization

- 📍 **Language list:** Editable inside `form.html`, section `Languages`.
- 📍 **Preface message:** Located in the top `<div class="card mb-4" id="prefaceCard">`
- 📍 **Field requirements:** Adjust `required` attributes directly in `form.html`.

---

## 📦 Dependencies

- [Bootstrap 5](https://getbootstrap.com/)
- [Flatpickr](https://flatpickr.js.org/)
- [jQuery 3.6](https://jquery.com/)
- Optional backend:
  - Flask (Python)
  - WeasyPrint / python-docx for export

---

## ✅ To Do (Optional Enhancements)

- [ ] Add autosave with localStorage
- [ ] Add inline validation messages
- [ ] Backend database storage (MySQL or PostgreSQL)
- [ ] Admin dashboard to view submitted applications

---

## 📧 Contact

For support or questions, please contact: [edouard.kombo@gmail.com](mailto:edouard.kombo@gmail.com)

---
