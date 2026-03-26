(function () {
  const config = window.CDArchiveAppConfig || { backend: "local" };

  // Firebase 연결 전까지는 로컬 저장소 어댑터를 기본값으로 사용합니다.
  // 다음 단계에서는 이 객체의 각 메서드를 Firestore CRUD로 치환하면 됩니다.
  const localAdapter = {
    getAllProfessors() {
      return window.CDArchive.getAllProfessors();
    },
    getProfessorById(id) {
      return window.CDArchive.getProfessorById(id);
    },
    getAdminDocuments() {
      return window.CDArchive.loadAdminDocuments();
    },
    saveAdminDocument(id, payload) {
      return window.CDArchive.updateAdminDocument(id, payload);
    },
    getContributions() {
      return window.CDArchive.loadContributions();
    },
    getEnrichedContributions() {
      return window.CDArchive.loadEnrichedContributions();
    },
    saveContribution(payload) {
      const items = window.CDArchive.loadContributions();
      items.push(payload);
      window.CDArchive.saveContributions(items);
      return payload;
    },
    updateContribution(id, patch) {
      const items = window.CDArchive.loadContributions().map((item) => {
        if (item.id !== id) {
          return item;
        }
        return { ...item, ...patch };
      });
      window.CDArchive.saveContributions(items);
    },
    getProfessorRequests() {
      return window.CDArchive.loadProfessorRequests();
    },
    saveProfessorRequest(payload) {
      return window.CDArchive.createProfessorRequest(payload);
    },
    updateProfessorRequest(id, patch) {
      return window.CDArchive.updateProfessorRequest(id, patch);
    },
    createProfessorEntry(payload) {
      return window.CDArchive.createProfessorEntry(payload);
    }
  };

  window.CDArchiveDataSource = {
    backend: config.backend,
    adapter: localAdapter
  };
})();
