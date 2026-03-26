(function () {
  const STORAGE_KEY = "cd-archive-contributions";
  const DOC_STORAGE_KEY = "cd-archive-admin-docs";
  const PROFESSOR_STORAGE_KEY = "cd-archive-custom-professors";
  const REQUEST_STORAGE_KEY = "cd-archive-professor-requests";
  const seed = window.CD_ARCHIVE_SEED || { professors: [], contributions: [] };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadContributions() {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed.contributions));
      return clone(seed.contributions);
    }

    try {
      return JSON.parse(stored);
    } catch (error) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed.contributions));
      return clone(seed.contributions);
    }
  }

  function saveContributions(items) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function loadProfessorRequests() {
    const stored = window.localStorage.getItem(REQUEST_STORAGE_KEY);
    if (!stored) {
      window.localStorage.setItem(REQUEST_STORAGE_KEY, JSON.stringify([]));
      return [];
    }

    try {
      return JSON.parse(stored);
    } catch (error) {
      window.localStorage.setItem(REQUEST_STORAGE_KEY, JSON.stringify([]));
      return [];
    }
  }

  function saveProfessorRequests(items) {
    window.localStorage.setItem(REQUEST_STORAGE_KEY, JSON.stringify(items));
  }

  function createProfessorRequest(payload) {
    const items = loadProfessorRequests();
    const request = {
      id: `r${Date.now()}`,
      professor: payload.professor.trim(),
      reason: (payload.reason || "").trim(),
      suggestedDifficulty: (payload.suggestedDifficulty || "").trim(),
      suggestedWorkload: (payload.suggestedWorkload || "").trim(),
      status: "pending",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    saveProfessorRequests([...items, request]);
    return request;
  }

  function updateProfessorRequest(id, patch) {
    const items = loadProfessorRequests().map((item) => {
      if (item.id !== id) {
        return item;
      }
      return {
        ...item,
        ...patch
      };
    });
    saveProfessorRequests(items);
  }

  function loadCustomProfessors() {
    const stored = window.localStorage.getItem(PROFESSOR_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    try {
      return JSON.parse(stored);
    } catch (error) {
      window.localStorage.setItem(PROFESSOR_STORAGE_KEY, JSON.stringify([]));
      return [];
    }
  }

  function saveCustomProfessors(items) {
    window.localStorage.setItem(PROFESSOR_STORAGE_KEY, JSON.stringify(items));
  }

  function getAllProfessors() {
    return [...clone(seed.professors), ...loadCustomProfessors()];
  }

  function createProfessorDocument(entry) {
    return {
      id: entry.id,
      professor: entry.professor,
      focus: entry.focus,
      difficulty: entry.difficulty,
      workload: entry.workload,
      quickTip: entry.quickTip,
      summaries: {
        survival: (entry.survival || []).map((item) => `- ${item.title}: ${item.body}`).join("\n"),
        strategy: (entry.strategy || []).map((item) => `- ${item.title}: ${item.body}`).join("\n"),
        archive: (entry.archive || []).map((item) => {
          if (item.list) {
            return `- ${item.title}: ${item.list.join(", ")}`;
          }
          return `- ${item.title}: ${item.body}`;
        }).join("\n")
      }
    };
  }

  function buildSeedDocuments() {
    return getAllProfessors().map(createProfessorDocument);
  }

  function loadAdminDocuments() {
    const stored = window.localStorage.getItem(DOC_STORAGE_KEY);
    if (!stored) {
      const initial = buildSeedDocuments();
      window.localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    try {
      return JSON.parse(stored);
    } catch (error) {
      const initial = buildSeedDocuments();
      window.localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  function saveAdminDocuments(items) {
    window.localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(items));
  }

  function ensureProfessorDocument(entry) {
    const docs = loadAdminDocuments();
    if (docs.some((item) => item.id === entry.id)) {
      return;
    }
    saveAdminDocuments([...docs, createProfessorDocument(entry)]);
  }

  function updateAdminDocument(professorId, summaries) {
    const docs = loadAdminDocuments().map((item) => {
      if (item.id !== professorId) {
        return item;
      }

      return {
        ...item,
        difficulty: typeof summaries.difficulty === "string" ? summaries.difficulty : item.difficulty,
        workload: typeof summaries.workload === "string" ? summaries.workload : item.workload,
        quickTip: typeof summaries.quickTip === "string" ? summaries.quickTip : item.quickTip,
        summaries: {
          ...item.summaries,
          ...summaries
        }
      };
    });

    saveAdminDocuments(docs);
    return docs.find((item) => item.id === professorId) || null;
  }

  function getProfessorById(id) {
    return getAllProfessors().find((item) => item.id === id) || getAllProfessors()[0];
  }

  function getPublicProfessorById(id) {
    const professor = getProfessorById(id);
    const doc = loadAdminDocuments().find((item) => item.id === professor.id);
    if (!professor) {
      return null;
    }

    if (!doc) {
      return professor;
    }

    return {
      ...professor,
      difficulty: doc.difficulty || professor.difficulty,
      workload: doc.workload || professor.workload,
      quickTip: doc.quickTip || professor.quickTip
    };
  }

  function getAllPublicProfessors() {
    return getAllProfessors().map((item) => getPublicProfessorById(item.id));
  }

  function getProfessorByCourse(course) {
    return getAllProfessors().find((item) => item.course === course) || null;
  }

  function getProfessorFromContribution(item) {
    if (item.professorId) {
      return getProfessorById(item.professorId);
    }
    if (item.professor) {
      return getAllProfessors().find((entry) => entry.professor === item.professor) || null;
    }
    if (item.course) {
      return getProfessorByCourse(item.course);
    }
    return null;
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function createCard(entry) {
    const card = document.createElement("article");
    card.className = "content-card";
    const content = entry.list
      ? `<ul>${entry.list.map((item) => `<li>${item}</li>`).join("")}</ul>`
      : `<p>${entry.body}</p>`;
    card.innerHTML = `<h3>${entry.title}</h3>${content}`;
    return card;
  }

  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderRichText(text) {
    const escaped = escapeHtml(String(text || ""));
    const withMarkdownLinks = escaped.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer">$1</a>'
    );
    const withBareLinks = withMarkdownLinks.replace(
      /(^|[\s(])(https?:\/\/[^\s<]+)/g,
      '$1<a href="$2" target="_blank" rel="noreferrer">$2</a>'
    );

    return withBareLinks
      .split("\n")
      .map((line) => {
        if (line.startsWith("- ")) {
          return `<div class="rich-line rich-bullet">${line.slice(2)}</div>`;
        }
        return `<div class="rich-line">${line || "&nbsp;"}</div>`;
      })
      .join("");
  }

  function drawKeywordCloud(canvas, keywords) {
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#fbfbf8";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(17, 17, 17, 0.12)";
    context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    keywords.forEach((item) => {
      context.font = `700 ${item.size}px "Noto Sans KR"`;
      context.fillStyle = item.color;
      context.fillText(item.word, item.x, item.y);
    });
  }

  function statusLabel(status) {
    if (status === "approved") {
      return "승인";
    }
    if (status === "rejected") {
      return "반려";
    }
    return "대기";
  }

  function inferSectionFromType(type) {
    if (type === "생존 팁") {
      return "survival";
    }
    if (type === "전략 정보") {
      return "strategy";
    }
    return "archive";
  }

  function sectionLabel(section) {
    if (section === "survival") {
      return "Survival";
    }
    if (section === "strategy") {
      return "Strategy";
    }
    return "Archive";
  }

  function priorityLabel(priority) {
    if (priority >= 2) {
      return "상단";
    }
    if (priority <= -1) {
      return "참고";
    }
    return "기본";
  }

  function enrichContribution(item) {
    const professor = getProfessorFromContribution(item);
    const section = inferSectionFromType(item.type);
    const priority = Number(item.priority || 0);
    const trust = Number(item.trust || 0);
    const usefulness = trust + (priority * 10);

    return {
      ...item,
      professor: professor ? professor.professor : (item.professor || item.course || ""),
      professorId: professor ? professor.id : null,
      professorName: professor ? professor.professor : (item.professor || item.course),
      section,
      sectionLabel: sectionLabel(section),
      priority,
      priorityLabel: priorityLabel(priority),
      usefulness,
      routePath: professor
        ? `${professor.professor} > ${sectionLabel(section)} > Community updates`
        : `${item.professor || item.course} > Community updates`
    };
  }

  function loadEnrichedContributions() {
    return loadContributions().map(enrichContribution);
  }

  function getApprovedContributionsForProfessor(professorId) {
    return loadEnrichedContributions()
      .filter((item) => item.status === "approved" && item.professorId === professorId)
      .sort((a, b) => b.usefulness - a.usefulness);
  }

  function slugifyProfessorName(name) {
    return name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9가-힣-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function createProfessorEntry(payload) {
    const all = getAllProfessors();
    const baseId = slugifyProfessorName(payload.professor) || `prof-${Date.now()}`;
    let nextId = baseId;
    let counter = 2;
    while (all.some((item) => item.id === nextId)) {
      nextId = `${baseId}-${counter}`;
      counter += 1;
    }

    const entry = {
      id: nextId,
      professor: payload.professor.trim(),
      focus: (payload.focus || "").trim() || "새 문서",
      difficulty: (payload.difficulty || "").trim() || "3.0 / 5",
      workload: (payload.workload || "").trim() || "중",
      quickTip: (payload.quickTip || "").trim(),
      survival: [],
      strategy: [],
      archive: [],
      keywords: []
    };

    saveCustomProfessors([...loadCustomProfessors(), entry]);
    ensureProfessorDocument(entry);
    return entry;
  }

  window.CDArchive = {
    professors: getAllProfessors(),
    getAllProfessors,
    getAllPublicProfessors,
    loadContributions,
    loadEnrichedContributions,
    saveContributions,
    loadProfessorRequests,
    saveProfessorRequests,
    createProfessorRequest,
    updateProfessorRequest,
    loadCustomProfessors,
    saveCustomProfessors,
    loadAdminDocuments,
    saveAdminDocuments,
    updateAdminDocument,
    createProfessorEntry,
    getProfessorById,
    getPublicProfessorById,
    getProfessorByCourse,
    getProfessorFromContribution,
    getQueryParam,
    createCard,
    renderRichText,
    drawKeywordCloud,
    statusLabel,
    sectionLabel,
    priorityLabel,
    inferSectionFromType,
    enrichContribution,
    getApprovedContributionsForProfessor
  };
})();
