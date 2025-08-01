document.addEventListener("DOMContentLoaded", function () {
  const sectionIds = ["Personal", "Education", "Employment", "Lang", "Signature"];
  let eduCount = 0;
  let jobCount = 0;

  function isSectionComplete(sectionId) {
    const container = document.querySelector(`#collapse${sectionId}`);
    if (!container) return false;

    const requiredInputs = container.querySelectorAll("[required]");

    for (let input of requiredInputs) {
      const isHidden = input.offsetParent === null || window.getComputedStyle(input).display === "none" || window.getComputedStyle(input).visibility === "hidden";

      if (!isHidden) {
        if ((input.type === "checkbox" || input.type === "radio") && !input.checked) {
          return false;
        } else if (!input.value || input.value.trim() === "") {
          return false;
        }
      }
    }

    return true;
  }

  function updateSectionIcon(sectionId) {
    const icon = document.getElementById(`tick-${sectionId.toLowerCase()}`);
    if (!icon) return;

    if (isSectionComplete(sectionId)) {
      icon.classList.remove("icon-incomplete");
      icon.classList.add("icon-complete");
      icon.textContent = "✔";
    } else {
      icon.classList.remove("icon-complete");
      icon.classList.add("icon-incomplete");
      icon.textContent = "⚠";
    }
  }

  function addNextButtons() {
    sectionIds.forEach((id, index) => {
      const collapseDiv = document.querySelector(`#collapse${id}`);
      if (!collapseDiv) return;

      const btn = document.createElement("button");
      btn.className = "btn btn-primary mt-3";
      btn.type = "button";
      btn.innerText = index === sectionIds.length - 1 ? "Review" : "Next Section →";

      btn.addEventListener("click", () => {
        updateSectionIcon(id);
        if (!isSectionComplete(id)) {
          alert("Please complete all required fields in this section first.");
          return;
        }
        const current = bootstrap.Collapse.getOrCreateInstance(document.querySelector(`#collapse${id}`));
        current.hide();

        if (index + 1 < sectionIds.length) {
          const next = bootstrap.Collapse.getOrCreateInstance(document.querySelector(`#collapse${sectionIds[index + 1]}`));
          next.show();
        } else {
          document.getElementById("responseMessage").innerHTML = `<div class='alert alert-success'>All sections complete. Please review before submitting.</div>`;
        }
      });

      collapseDiv.appendChild(btn);
    });
  }

  function serializeForm(formElement) {
    const data = {};
    const formData = new FormData(formElement);
    for (const [key, value] of formData.entries()) {
      if (key.endsWith("[]")) {
        const cleanKey = key.slice(0, -2);
        if (!Array.isArray(data[cleanKey])) data[cleanKey] = [];
        data[cleanKey].push(value);
      } else {
        if (data[key]) {
          if (!Array.isArray(data[key])) data[key] = [data[key]];
          data[key].push(value);
        } else {
          data[key] = value;
        }
      }
    }
    return data;
  }

  function handleFormSubmit() {
    const form = document.getElementById("employmentForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      sectionIds.forEach(updateSectionIcon);

      const incomplete = sectionIds.filter(id => !isSectionComplete(id));
      if (incomplete.length > 0) {
        alert("Please complete all required sections before submitting.");
        return;
      }

      const data = serializeForm(form);

      fetch("/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      })
        .then(res => res.json())
        .then(res => {
          if (res.status === "success") {
            document.getElementById("responseMessage").innerHTML = `
              <div class="alert alert-success">
                <p>Form submitted successfully!</p>
                <button class="btn btn-sm btn-outline-secondary me-2" onclick='exportDoc("pdf", ${JSON.stringify(data)})'>Export PDF</button>
                <button class="btn btn-sm btn-outline-secondary" onclick='exportDoc("word", ${JSON.stringify(data)})'>Export Word</button>
              </div>`;
          } else {
            throw new Error(res.message);
          }
        })
        .catch(err => {
          document.getElementById("responseMessage").innerHTML = `<div class="alert alert-danger">Error: ${err.message}</div>`;
        });
    });
  }

  window.exportDoc = function (type, data) {
    fetch(`/export/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(res => {
        if (res.status === "success" && res.path) {
          window.open(res.path, "_blank");
        } else {
          alert("Export failed.");
        }
      });
  }

  function yearOptionsHTML() {
    const now = new Date().getFullYear();
    const start = now - 80;
    let html = "<option value='' disabled selected>Select year</option>";
    for (let y = now; y >= start; y--) {
      html += `<option value='${y}'>${y}</option>`;
    }
    return html;
  }

  function addEducation() {
    const section = document.getElementById('education-section');
    const block = document.createElement('div');
    block.className = 'border p-3 mb-3';
    block.innerHTML = `
      <input type="text" class="form-control mb-2" name="education[${eduCount}][institution]" placeholder="College / University*" required>
      <select class="form-select mb-2" name="education[${eduCount}][start]" required>${yearOptionsHTML()}</select>
      <select class="form-select mb-2" name="education[${eduCount}][end]" required>${yearOptionsHTML()}</select>
      <input type="text" class="form-control mb-2" name="education[${eduCount}][degree]" placeholder="Degree Type*" required>
      <input type="text" class="form-control mb-2" name="education[${eduCount}][program]" placeholder="Program of Study*" required>
    `;
    section.appendChild(block);
    eduCount++;
  }

  function addJob() {
    const section = document.getElementById('job-section');
    const block = document.createElement('div');
    block.className = 'border p-3 mb-3';
    block.innerHTML = `
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][company]" placeholder="Company Name*" required>
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][street]" placeholder="Street Name*" required>
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][city_country]" placeholder="City, Country*" required>
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][title]" placeholder="Job Title*" required>
      <textarea class="form-control mb-2" name="jobs[${jobCount}][duties]" placeholder="Job Duties*" required></textarea>
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][supervisor]" placeholder="Supervisor Name">
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][supervisor_email]" placeholder="Supervisor Email">
      <input type="text" class="form-control mb-2 job-date-range" name="jobs[${jobCount}][date_range]" placeholder="Employment Date Range">
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][salary_start]" placeholder="Starting Salary">
      <input type="text" class="form-control mb-2" name="jobs[${jobCount}][salary_end]" placeholder="Ending Salary">
      <textarea class="form-control mb-2" name="jobs[${jobCount}][reason]" placeholder="Reason for Leaving"></textarea>
      <div class="form-check">
        <input class="form-check-input" type="checkbox" name="jobs[${jobCount}][reference_ok]" value="yes">
        <label class="form-check-label">May we contact this employer?</label>
      </div>
    `;
    section.appendChild(block);
    flatpickr(".job-date-range", { mode: "range", dateFormat: "Y-m-d" });
    jobCount++;
  }

  // initialize one entry each
  addEducation();
  addJob();

  addNextButtons();
  handleFormSubmit();

  document.getElementById("employmentForm").addEventListener("input", function (e) {
    const currentVisible = sectionIds.find(id => {
      const el = document.querySelector(`#collapse${id}`);
      return el && el.classList.contains("show");
    });
    if (currentVisible) {
      updateSectionIcon(currentVisible);
    }
  });

  function bindAddButtons() {
    const eduBtn = document.getElementById("addEducationBtn");
    const jobBtn = document.getElementById("addJobBtn");

    if (eduBtn && !eduBtn.dataset.bound) {
      eduBtn.addEventListener("click", addEducation);
      eduBtn.dataset.bound = "true";
    }

    if (jobBtn && !jobBtn.dataset.bound) {
      jobBtn.addEventListener("click", addJob);
      jobBtn.dataset.bound = "true";
    }
  }

  // Attempt immediate bind
  bindAddButtons();

  // Fallback in case DOM is still rendering
  setTimeout(bindAddButtons, 600);

  flatpickr(".job-date-range", { mode: "range", dateFormat: "Y-m-d" });
});

