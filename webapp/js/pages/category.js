(async () => {
  let list = CATEGORIES;
  try {
    const res = await api.getCategories();
    if (res.code === 'ok' && res.categories && res.categories.length) {
      list = res.categories.map((c) => ({ id: c.category_id, name: c.name }));
    }
  } catch (e) {
    console.error(e);
  }
  document.getElementById('category-list').innerHTML = list
    .map((c) => `<a class="category-item" href="list.jsp?type=CATEGORY&category_id=${encodeURIComponent(c.id)}">${escapeHtml(c.name)}</a>`)
    .join('');
})();
