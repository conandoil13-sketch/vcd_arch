(function () {
  const queue = document.querySelector("#adminQueue");
  if (!queue) {
    return;
  }

  const pendingCount = document.querySelector("#pendingCount");
  const approvedCount = document.querySelector("#approvedCount");
  const trustAverage = document.querySelector("#trustAverage");
  const structuredCount = document.querySelector("#structuredCount");
  const editorWorkspace = document.querySelector("#editorWorkspace");
  const requestQueue = document.querySelector("#requestQueue");
  const submissionModal = document.querySelector("#submissionModal");
  const modalContent = document.querySelector("#modalContent");
  const modalApprove = document.querySelector("#modalApprove");
  const modalReject = document.querySelector("#modalReject");
  const newProfessorForm = document.querySelector("#newProfessorForm");
  let selectedProfessorId = window.CDArchive.getAllProfessors()[0]?.id || null;
  let selectedSubmissionId = null;

  function updateStats(items) {
    const pending = items.filter((item) => item.status === "pending").length;
    const approved = items.filter((item) => item.status === "approved").length;
    const average = items.length
      ? Math.round(items.reduce((sum, item) => sum + Number(item.trust || 0), 0) / items.length)
      : 0;

    pendingCount.textContent = String(pending);
    approvedCount.textContent = String(approved);
    trustAverage.textContent = `${average}%`;
    structuredCount.textContent = String(approved);
  }

  function updateItem(id, patch) {
    const items = window.CDArchive.loadContributions().map((item) => {
      if (item.id !== id) {
        return item;
      }

      return {
        ...item,
        ...patch
      };
    });

    window.CDArchive.saveContributions(items);
    render();
  }

  function setStatus(id, nextStatus) {
    const current = window.CDArchive.loadContributions().find((item) => item.id === id);
    if (!current) {
      return;
    }

    updateItem(id, {
      status: nextStatus,
      trust: nextStatus === "approved"
        ? Math.min(99, Number(current.trust) + 8)
        : nextStatus === "rejected"
          ? Math.max(25, Number(current.trust) - 12)
          : Number(current.trust)
    });
  }

  function setPriority(id, nextPriority) {
    updateItem(id, { priority: nextPriority });
  }

  function getCurrentSubmission() {
    if (!selectedSubmissionId) {
      return null;
    }
    return window.CDArchive.loadEnrichedContributions().find((item) => item.id === selectedSubmissionId) || null;
  }

  function openModal(id) {
    selectedSubmissionId = id;
    const item = getCurrentSubmission();
    if (!item) {
      return;
    }

    selectedProfessorId = item.professorId || selectedProfessorId;
    submissionModal.hidden = false;
    document.body.classList.add("modal-open");
    modalContent.innerHTML = `
      <div class="preview-card">
        <div class="preview-path">${item.routePath}</div>
        <div class="preview-steps">
          <div class="preview-step">
            <strong>${item.type} · ${item.professorName}</strong>
            <p>${item.text}</p>
            ${(item.suggestedDifficulty || item.suggestedWorkload) ? `
              <p class="ghost-link">
                ${item.suggestedDifficulty ? `감자지수 제안 ${item.suggestedDifficulty}` : ""}
                ${item.suggestedDifficulty && item.suggestedWorkload ? " · " : ""}
                ${item.suggestedWorkload ? `과제량 체감 제안 ${item.suggestedWorkload}` : ""}
              </p>
            ` : ""}
          </div>
          <div class="preview-step">
            <strong>추천 반영 위치</strong>
            <p>${item.sectionLabel} 문단으로 분류됩니다. 현재 우선도는 ${item.priorityLabel}, 유용도는 ${item.usefulness}입니다.</p>
          </div>
          <div class="preview-step">
            <strong>처리 방식</strong>
            <p>오른쪽 문서 편집기에서 텍스트를 직접 수정한 뒤 따로 저장하세요. 승인이나 반려는 제보 상태만 처리하고 자동 반영은 하지 않습니다.</p>
          </div>
        </div>
      </div>
    `;
    renderEditor();
  }

  function closeModal() {
    submissionModal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function renderEditor() {
    const professor = window.CDArchive.getProfessorById(selectedProfessorId);
    const docs = window.CDArchive.loadAdminDocuments();
    const doc = docs.find((item) => item.id === professor.id);
    const currentSubmission = getCurrentSubmission();

    if (!doc) {
      editorWorkspace.innerHTML = `<div class="empty-state">편집할 문서를 찾을 수 없습니다.</div>`;
      return;
    }

    const professorList = window.CDArchive.getAllProfessors();
    const professorOptions = professorList
      .map((item) => `<option value="${item.id}"${item.id === professor.id ? " selected" : ""}>${item.professor}</option>`)
      .join("");

    editorWorkspace.innerHTML = `
      <div class="editor-top">
        <div>
          <p class="section-label">Current document</p>
          <h3>${professor.professor}</h3>
          <p class="ghost-link">${professor.focus} 아카이브</p>
        </div>
        <div class="editor-controls">
          <select id="editorProfessorSelect">${professorOptions}</select>
          <a class="button-line" href="./professor.html?id=${professor.id}" target="_blank" rel="noreferrer">공개 문서 보기</a>
        </div>
      </div>
      <div class="editor-route">
        ${currentSubmission && currentSubmission.professorId === professor.id
          ? `현재 모달 제보는 <strong>${currentSubmission.sectionLabel}</strong> 참고용으로 열려 있습니다. 반영은 직접 편집해야 합니다.`
          : "제보를 열면 해당 문서로 포커스가 이동합니다."}
      </div>
      <div class="editor-sections">
        <div class="editor-metrics">
          <label>
            <span>감자지수</span>
            <input id="editorDifficulty" type="text" value="${doc.difficulty || professor.difficulty || ""}" placeholder="예: 1.0 / 5">
            <small class="field-hint">원하는 값으로 직접 입력할 수 있습니다. 예: 1.0 / 5</small>
          </label>
          <label>
            <span>과제량 체감</span>
            <select id="editorWorkload">
              ${["하","중하","중","중상","상"]
                .map((value) => `<option value="${value}"${value === (doc.workload || professor.workload) ? " selected" : ""}>${value}</option>`)
                .join("")}
            </select>
            <small class="field-hint">공개 문서 상단과 탐색 카드에 함께 반영됩니다.</small>
          </label>
        </div>
        <label>
          <span>Quick tip</span>
          <textarea id="editorQuickTip" rows="4">${doc.quickTip || professor.quickTip || ""}</textarea>
        </label>
        <label>
          <span>Survival 본문</span>
          <textarea id="editorSurvival" rows="8">${doc.summaries.survival}</textarea>
          <small class="field-hint">빈 줄을 넣으면 카드가 나뉘고, 첫 줄은 카드 제목처럼 사용됩니다. 제목: 내용 형식도 가능합니다.</small>
        </label>
        <label>
          <span>Strategy 본문</span>
          <textarea id="editorStrategy" rows="8">${doc.summaries.strategy}</textarea>
          <small class="field-hint">빈 줄을 넣으면 카드가 나뉘고, 첫 줄은 카드 제목처럼 사용됩니다. 제목: 내용 형식도 가능합니다.</small>
        </label>
        <label>
          <span>Archive 본문</span>
          <textarea id="editorArchive" rows="8">${doc.summaries.archive}</textarea>
          <small class="field-hint">빈 줄을 넣으면 카드가 나뉘고, 첫 줄은 카드 제목처럼 사용됩니다. 링크는 [이름](https://example.com) 형식이나 https://... 주소 그대로 입력하면 공개 문서에서 클릭할 수 있게 표시됩니다.</small>
        </label>
      </div>
      <div class="editor-actions">
        <button id="saveDocument" class="button-line" type="button">문서 저장</button>
      </div>
      <div class="preview-card">
        <div class="preview-step">
          <strong>운영 원칙</strong>
          <p>각 섹션 본문은 관리자 편집 텍스트가 실제 공개 문서를 대체합니다. 승인 버튼은 큐 정리 용도로만 사용합니다.</p>
        </div>
      </div>
    `;

    const select = document.querySelector("#editorProfessorSelect");
    const saveButton = document.querySelector("#saveDocument");
    if (select) {
      select.addEventListener("change", (event) => {
        selectedProfessorId = event.target.value;
        renderEditor();
      });
    }
    if (saveButton) {
      saveButton.addEventListener("click", saveDocumentEdits);
    }
  }

  function handleRequestCreate(requestId) {
    const request = window.CDArchive.loadProfessorRequests().find((item) => item.id === requestId);
    if (!request) {
      return;
    }
    const created = window.CDArchive.createProfessorEntry({
      professor: request.professor,
      focus: "요청으로 생성된 문서",
      difficulty: request.suggestedDifficulty || "3.0 / 5",
      workload: request.suggestedWorkload || "중",
      quickTip: request.reason || ""
    });
    window.CDArchive.updateProfessorRequest(requestId, { status: "created", createdProfessorId: created.id });
    selectedProfessorId = created.id;
    render();
  }

  function handleRequestMerge(requestId) {
    const request = window.CDArchive.loadProfessorRequests().find((item) => item.id === requestId);
    if (!request) {
      return;
    }
    const existing = window.CDArchive.getAllProfessors().find((item) => item.professor === request.professor);
    if (existing) {
      selectedProfessorId = existing.id;
    }
    window.CDArchive.updateProfessorRequest(requestId, {
      status: "merged",
      mergedProfessorId: existing ? existing.id : null
    });
    render();
  }

  function handleRequestHold(requestId) {
    window.CDArchive.updateProfessorRequest(requestId, { status: "hold" });
    render();
  }

  function renderRequests() {
    if (!requestQueue) {
      return;
    }
    const requests = window.CDArchive.loadProfessorRequests()
      .filter((item) => item.status === "pending")
      .slice()
      .reverse();
    requestQueue.innerHTML = "";

    if (!requests.length) {
      requestQueue.innerHTML = `<div class="empty-state">대기 중인 문서 요청이 없습니다.</div>`;
      return;
    }

    requests.forEach((item) => {
      const existing = window.CDArchive.getAllProfessors().find((entry) => entry.professor === item.professor);
      const row = document.createElement("article");
      row.className = "admin-row queue-row";
      row.innerHTML = `
        <div class="admin-row-main">
          <div class="admin-row-top">
            <strong>문서 요청 · ${item.professor}</strong>
            <span class="status-badge status-pending">대기</span>
          </div>
          <p>${item.reason || "요청 이유 없음"}</p>
          <div class="admin-row-meta">
            <span>${item.createdAt}</span>
            ${item.suggestedDifficulty ? `<span>감자지수 제안 ${item.suggestedDifficulty}</span>` : ""}
            ${item.suggestedWorkload ? `<span>과제량 제안 ${item.suggestedWorkload}</span>` : ""}
            ${existing ? `<span>기존 문서 존재</span>` : `<span>새 문서 필요</span>`}
          </div>
        </div>
        <div class="admin-actions">
          <button class="button-line" data-request-create="${item.id}">새 문서 생성</button>
          <button class="button-line" data-request-merge="${item.id}">기존 문서로 처리</button>
          <button class="button-line" data-request-hold="${item.id}">보류</button>
        </div>
      `;
      requestQueue.appendChild(row);
    });

    requestQueue.querySelectorAll("button[data-request-create]").forEach((button) => {
      button.addEventListener("click", () => handleRequestCreate(button.dataset.requestCreate));
    });
    requestQueue.querySelectorAll("button[data-request-merge]").forEach((button) => {
      button.addEventListener("click", () => handleRequestMerge(button.dataset.requestMerge));
    });
    requestQueue.querySelectorAll("button[data-request-hold]").forEach((button) => {
      button.addEventListener("click", () => handleRequestHold(button.dataset.requestHold));
    });
  }

  function saveDocumentEdits() {
    const difficulty = document.querySelector("#editorDifficulty");
    const workload = document.querySelector("#editorWorkload");
    const quickTip = document.querySelector("#editorQuickTip");
    const survival = document.querySelector("#editorSurvival");
    const strategy = document.querySelector("#editorStrategy");
    const archive = document.querySelector("#editorArchive");
    if (!difficulty || !workload || !quickTip || !survival || !strategy || !archive || !selectedProfessorId) {
      return;
    }

    window.CDArchive.updateAdminDocument(selectedProfessorId, {
      difficulty: difficulty.value.trim(),
      workload: workload.value.trim(),
      quickTip: quickTip.value.trim(),
      survival: survival.value.trim(),
      strategy: strategy.value.trim(),
      archive: archive.value.trim()
    });
    renderEditor();
  }

  function approveCurrentSubmission() {
    const item = getCurrentSubmission();
    if (!item) {
      return;
    }
    setStatus(item.id, "approved");
    closeModal();
  }

  function rejectCurrentSubmission() {
    const item = getCurrentSubmission();
    if (!item) {
      return;
    }
    setStatus(item.id, "rejected");
    closeModal();
  }

  function render() {
    const items = window.CDArchive.loadEnrichedContributions().slice().reverse();
    const pendingItems = items.filter((item) => item.status === "pending");
    queue.innerHTML = "";
    updateStats(items);

    if (!pendingItems.length) {
      queue.innerHTML = `<div class="empty-state">대기 중인 제보가 없습니다.</div>`;
    }

    pendingItems.forEach((item) => {
      const row = document.createElement("article");
      row.className = "admin-row queue-row";
      row.innerHTML = `
        <div class="admin-row-main">
          <div class="admin-row-top">
            <strong>${item.type} · ${item.professorName}</strong>
            <span class="status-badge status-pending">대기</span>
          </div>
          <p>${item.text}</p>
          <div class="admin-row-meta">
            <span>${item.createdAt}</span>
            <span>신뢰도 ${item.trust}%</span>
            <span>우선도 ${item.priorityLabel}</span>
            ${item.suggestedDifficulty ? `<span>감자지수 제안 ${item.suggestedDifficulty}</span>` : ""}
            ${item.suggestedWorkload ? `<span>과제량 제안 ${item.suggestedWorkload}</span>` : ""}
            <span>${item.routePath}</span>
          </div>
        </div>
        <div class="admin-actions">
          <button class="button-line" data-open-id="${item.id}">제보 보기</button>
          <button class="button-line" data-id="${item.id}" data-priority="2">상단 고정</button>
          <button class="button-line" data-id="${item.id}" data-priority="0">기본</button>
          <button class="button-line" data-id="${item.id}" data-priority="-1">참고</button>
        </div>
      `;
      queue.appendChild(row);
    });

    queue.querySelectorAll("button[data-open-id]").forEach((button) => {
      button.addEventListener("click", () => openModal(button.dataset.openId));
    });

    queue.querySelectorAll("button[data-id]").forEach((button) => {
      button.addEventListener("click", () => {
        setPriority(button.dataset.id, Number(button.dataset.priority));
      });
    });

    const current = getCurrentSubmission();
    if (current && current.status !== "pending") {
      selectedSubmissionId = null;
    }
    renderRequests();
    renderEditor();
  }

  submissionModal.addEventListener("click", (event) => {
    if (event.target instanceof HTMLElement && event.target.dataset.closeModal === "true") {
      closeModal();
    }
  });
  modalApprove.addEventListener("click", approveCurrentSubmission);
  modalReject.addEventListener("click", rejectCurrentSubmission);
  if (newProfessorForm) {
    newProfessorForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(newProfessorForm);
      const name = String(formData.get("newProfessorName") || "").trim();
      if (!name) {
        return;
      }
      const created = window.CDArchive.createProfessorEntry({
        professor: name,
        focus: String(formData.get("newProfessorFocus") || ""),
        difficulty: String(formData.get("newProfessorDifficulty") || ""),
        workload: String(formData.get("newProfessorWorkload") || ""),
        quickTip: String(formData.get("newProfessorQuickTip") || "")
      });
      selectedProfessorId = created.id;
      newProfessorForm.reset();
      render();
    });
  }

  render();
})();
