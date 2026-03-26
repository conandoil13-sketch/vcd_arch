(function () {
  const form = document.querySelector("#contributionForm");
  const requestForm = document.querySelector("#requestForm");
  const professorSelect = document.querySelector("#professorSelect");
  const recentContributions = document.querySelector("#recentContributions");
  if (!form || !professorSelect || !recentContributions) {
    return;
  }

  const typeMap = {
    survival: "생존 팁",
    strategy: "전략 정보",
    archive: "레퍼런스/자료"
  };

  function populateProfessors() {
    professorSelect.innerHTML = window.CDArchive.getAllProfessors()
      .map((entry) => `<option value="${entry.id}">${entry.professor}</option>`)
      .join("");
  }

  function renderRecent() {
    const items = window.CDArchive.loadContributions().slice().reverse();
    recentContributions.innerHTML = "";

    items.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div class="feed-main">
          <strong>${item.type} · ${item.professor || item.course}</strong>
          <p>${item.text}</p>
          ${item.suggestedDifficulty || item.suggestedWorkload ? `
            <p class="ghost-link">
              ${item.suggestedDifficulty ? `감자지수 제안 ${item.suggestedDifficulty}` : ""}
              ${item.suggestedDifficulty && item.suggestedWorkload ? " · " : ""}
              ${item.suggestedWorkload ? `과제량 체감 제안 ${item.suggestedWorkload}` : ""}
            </p>
          ` : ""}
        </div>
        <div class="feed-side">
          <span class="status-badge status-${item.status}">${window.CDArchive.statusLabel(item.status)}</span>
          <small>${item.createdAt}</small>
        </div>
      `;
      recentContributions.appendChild(li);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const text = String(data.get("contributionText") || "").trim();
    if (!text) {
      return;
    }
    const professorId = String(data.get("professorSelect"));
    const professor = window.CDArchive.getProfessorById(professorId);

    const items = window.CDArchive.loadContributions();
    items.push({
      id: `c${Date.now()}`,
      professorId,
      professor: professor.professor,
      type: typeMap[String(data.get("contributionType"))],
      text,
      suggestedDifficulty: String(data.get("suggestedDifficulty") || "").trim(),
      suggestedWorkload: String(data.get("suggestedWorkload") || "").trim(),
      status: "pending",
      trust: 72,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    window.CDArchive.saveContributions(items);
    form.reset();
    populateProfessors();
    renderRecent();
  });

  if (requestForm) {
    requestForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(requestForm);
      const professor = String(data.get("requestProfessorName") || "").trim();
      if (!professor) {
        return;
      }
      window.CDArchive.createProfessorRequest({
        professor,
        reason: String(data.get("requestReason") || ""),
        suggestedDifficulty: String(data.get("requestDifficulty") || ""),
        suggestedWorkload: String(data.get("requestWorkload") || "")
      });
      requestForm.reset();
    });
  }

  populateProfessors();
  renderRecent();
})();
