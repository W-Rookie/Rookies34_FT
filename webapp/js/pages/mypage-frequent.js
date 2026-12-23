requireLogin();
let page = 1;

async function load() {
  const res = await api.getFrequentProducts(page);
  if (res.code !== 'ok') return;
  renderProductGrid(document.getElementById('product-list'), res.products);
  renderPagination(document.getElementById('pagination'), page, res.num, (p) => { page = p; load(); });
}
load();
