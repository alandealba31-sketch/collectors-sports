(() => {
  const catalog = window.CS_CATALOG;
  if (!catalog) return;

  function repairCatalogIndexes(root = document) {
    root.querySelectorAll?.('[data-use-catalog-card]').forEach(button => {
      const collectionId = button.dataset.useCatalogCard;
      const checklist = catalog.checklists?.[collectionId] || [];
      const numberText = button.querySelector('.catalog-number')?.textContent?.replace('#','').trim();
      const playerText = button.querySelector('.catalog-player strong')?.textContent?.trim();
      const matches = row => row && String(row[0]) === numberText && String(row[1]) === playerText;
      const currentIndex = Number(button.dataset.catalogCardIndex);
      if (matches(checklist[currentIndex])) return;
      const candidates = checklist.flatMap((row, index) => matches(row) ? [index] : []);
      if (candidates.length === 1) button.dataset.catalogCardIndex = String(candidates[0]);
    });
  }

  repairCatalogIndexes();
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) repairCatalogIndexes(node);
      });
    }
  });
  observer.observe(document.documentElement, {subtree:true, childList:true});
})();

