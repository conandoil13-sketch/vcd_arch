(function () {
  const name = document.querySelector("#profileName");
  if (!name) {
    return;
  }

  const selected = window.CDArchive.getPublicProfessorById(window.CDArchive.getQueryParam("id"));
  const adminDoc = window.CDArchive.loadAdminDocuments().find((item) => item.id === selected.id) || null;
  document.title = `${selected.professor} - CD Archive`;

  document.querySelector("#profileName").textContent = selected.professor;
  document.querySelector("#profileMeta").textContent = `${selected.focus} 아카이브`;
  document.querySelector("#profileDifficulty").textContent = selected.difficulty;
  document.querySelector("#profileWorkload").textContent = selected.workload;
  document.querySelector("#profileQuickTip").textContent = selected.quickTip;

  const survival = document.querySelector("#survivalContent");
  const strategy = document.querySelector("#strategyContent");
  const archive = document.querySelector("#archiveContent");

  function parseAdminCards(text) {
    return text
      .trim()
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block, index) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        if (!lines.length) {
          return null;
        }

        const firstLine = lines[0];
        let title = `카드 ${index + 1}`;
        let bodyLines = lines;

        if (firstLine.startsWith("# ")) {
          title = firstLine.slice(2).trim();
          bodyLines = lines.slice(1);
        } else if (firstLine.includes(":")) {
          const [head, ...rest] = firstLine.split(":");
          title = head.trim();
          const firstBody = rest.join(":").trim();
          bodyLines = [firstBody, ...lines.slice(1)].filter(Boolean);
        } else if (lines.length > 1) {
          title = firstLine;
          bodyLines = lines.slice(1);
        }

        return {
          title,
          body: bodyLines.join("\n").trim()
        };
      })
      .filter(Boolean);
  }

  function renderAdminSection(container, text) {
    if (!text || !text.trim()) {
      return false;
    }
    const cards = parseAdminCards(text);
    cards.forEach((item) => {
      const block = document.createElement("article");
      block.className = "content-card community-card";
      block.innerHTML = `
        <div class="community-card-top">
          <strong>${item.title}</strong>
          <div class="community-meta">
            <span class="status-badge">편집됨</span>
          </div>
        </div>
        <div class="rich-text">${window.CDArchive.renderRichText(item.body || item.title)}</div>
      `;
      container.appendChild(block);
    });
    return true;
  }

  const renderedSurvival = adminDoc ? renderAdminSection(survival, adminDoc.summaries.survival) : false;
  const renderedStrategy = adminDoc ? renderAdminSection(strategy, adminDoc.summaries.strategy) : false;
  const renderedArchive = adminDoc ? renderAdminSection(archive, adminDoc.summaries.archive) : false;

  if (!renderedSurvival) {
    selected.survival.forEach((item) => survival.appendChild(window.CDArchive.createCard(item)));
  }
  if (!renderedStrategy) {
    selected.strategy.forEach((item) => strategy.appendChild(window.CDArchive.createCard(item)));
  }
  if (!renderedArchive) {
    selected.archive.forEach((item) => archive.appendChild(window.CDArchive.createCard(item)));
  }

  window.CDArchive.drawKeywordCloud(document.querySelector("#keywordCanvas"), selected.keywords);
})();
