# employment_app/app.py

from flask import Flask, render_template, request, jsonify, send_from_directory
from utils.export import generate_pdf, generate_word
from datetime import datetime
import traceback
import os
import json

app = Flask(__name__)

@app.route('/')
def form():
    return render_template('form.html', today=datetime.today().strftime('%Y-%m-%d'))

@app.route('/submit', methods=['POST'])
def submit():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"status": "error", "message": "No form data received."}), 400

        # Auto-set signature date and finalization toggle
        data['signature_date'] = datetime.today().strftime('%Y-%m-%d')
        data['finalize_acknowledgement'] = True

        # Save submission locally
        os.makedirs("submissions", exist_ok=True)
        with open(f"submissions/form_{datetime.now().isoformat()}.json", "w") as f:
            json.dump(data, f, indent=2)

        return jsonify({"status": "success", "message": "Form submitted successfully.", "data": data})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/static/exports/<filename>")
def download_file(filename):
    return send_from_directory("static/exports", filename)

@app.route("/export/<format>", methods=["POST"])
def export(format):
    data = request.get_json()
    if format == "pdf":
        path = generate_pdf(data)
    elif format == "word":
        path = generate_word(data)
    else:
        return jsonify({"status": "error", "message": "Unsupported format"}), 400

    filename = os.path.basename(path)
    return jsonify({
        "status": "success",
        "path": f"/static/exports/{filename}"
    })

# If you still want separate routes:
@app.route("/export/pdf", methods=["POST"])
def export_pdf_direct():
    data = request.get_json()
    path = generate_pdf(data)
    if not os.path.exists(path):
        return jsonify({"status": "error", "message": "PDF not generated"}), 500
    filename = os.path.basename(path)
    return jsonify({"status": "success", "path": f"/static/exports/{filename}"})

@app.route("/export/word", methods=["POST"])
def export_word_direct():
    data = request.get_json()
    path = generate_word(data)
    if not os.path.exists(path):
        return jsonify({"status": "error", "message": "Word file not generated"}), 500
    filename = os.path.basename(path)
    return jsonify({"status": "success", "path": f"/static/exports/{filename}"})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

