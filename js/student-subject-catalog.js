/* Authoritative learner subject list: class activation + a real published question bank. */
(() => {
  "use strict";
  const META = {
    science: {label:"Science",icon:"🧪"},
    "science-sof": {label:"Science - SOF",icon:"🏆"},
    mathematics: {label:"Mathematics",icon:"📐"},
    "mathematics-sof": {label:"Mathematics - SOF",icon:"🏆"},
    english: {label:"English",icon:"📚"},
    "english-sof": {label:"English - SOF",icon:"🏆"},
    "social-science": {label:"Social Science",icon:"🌍"},
    hindi: {label:"Hindi",icon:"📝"},
    physics: {label:"Physics",icon:"⚛️"},
    chemistry: {label:"Chemistry",icon:"🧪"},
    biology: {label:"Biology",icon:"🧬"},
    "computer-science": {label:"Computer Science",icon:"💻"}
  };
  const cache = new Map();

  async function load(classId) {
    const id = String(classId || "").trim();
    if (!/^\d{1,2}$/.test(id)) return [];
    if (cache.has(id)) return cache.get(id);

    const pending = (async () => {
      const response = await fetch("./data/classes.json", {cache:"no-store"});
      if (!response.ok) throw new Error("The class activation catalogue is unavailable.");
      const catalogue = await response.json();
      if (catalogue?.kind !== "class-catalog" || !Array.isArray(catalogue.classes)) {
        throw new Error("The class activation catalogue is invalid.");
      }
      const row = catalogue.classes.find(item =>
        String(item.classId) === id && item.active !== false
      );
      if (!row || !Array.isArray(row.subjects)) return [];

      const uniqueIds = [...new Set(row.subjects.map(value => String(value || "").trim()).filter(Boolean))];
      const resolved = await Promise.all(uniqueIds.map(async subjectId => {
        try {
          const meta = META[subjectId];
          if (!meta) return null;
          const bankId = id === "10" ? subjectId : "class-" + id + "-" + subjectId;
          const bankResponse = await fetch("./data/" + bankId + ".json", {cache:"no-store"});
          if (!bankResponse.ok) return null;
          const bank = await bankResponse.json();
          if (!Array.isArray(bank)) return null;
          const questionCount = bank.reduce((total, chapter) =>
            total + (Array.isArray(chapter?.questions) ? chapter.questions.length : 0), 0);
          if (!questionCount) return null;
          return {
            id: subjectId,
            label: meta.label,
            icon: meta.icon,
            questionCount,
            bankId,
            href: "./practice.html?subject=" + encodeURIComponent(subjectId)
          };
        } catch (_) {
          return null;
        }
      }));
      return resolved.filter(Boolean);
    })();

    cache.set(id, pending);
    try {
      const result = await pending;
      cache.set(id, Promise.resolve(result));
      return result;
    } catch (error) {
      cache.delete(id);
      throw error;
    }
  }

  window.C10StudentSubjectCatalog = Object.freeze({load});
})();
