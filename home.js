(function () {
  const archiveList = document.querySelector("#archiveList");
  const searchInput = document.querySelector("#searchInput");
  if (!archiveList || !searchInput) {
    return;
  }

  function render(query) {
    const normalized = (query || "").trim().toLowerCase();
    const items = window.CDArchive.getAllPublicProfessors().filter((entry) => {
      const target = `${entry.professor} ${entry.focus || ""}`.toLowerCase();
      return target.includes(normalized);
    });

    archiveList.innerHTML = "";

    items.forEach((entry) => {
      const card = document.createElement("a");
      card.className = "archive-item";
      card.href = `./professor.html?id=${entry.id}`;
      card.innerHTML = `
        <div>
          <p class="archive-name">${entry.professor}</p>
        </div>
        <div class="archive-meta">
          <span>기록 보기</span>
          <strong>${entry.difficulty}</strong>
        </div>
      `;
      archiveList.appendChild(card);
    });

    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "검색 결과가 없습니다.";
      archiveList.appendChild(empty);
    }
  }

  searchInput.addEventListener("input", (event) => render(event.target.value));
  render("");
})();
