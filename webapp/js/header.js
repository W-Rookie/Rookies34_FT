async function renderHeader() {
  const loggedIn = auth.isLoggedIn();
  document.getElementById('menu-guest').hidden = loggedIn;
  document.getElementById('menu-user').hidden = !loggedIn;
  if (!loggedIn) return; 

  try {
    
    const me = await api.getMe();
    if (me.code === 'ok') document.getElementById('user-name').textContent = `${me.name}님`;
    const cart = await api.getCart();
    if (cart.code === 'ok') document.getElementById('cart-count').textContent = cart.num;
  } catch (e) {
    console.error(e);
  }
}

document.getElementById('logout-btn').onclick = async (e) => {
  e.preventDefault();
  auth.clear(); 
  location.href = 'index.jsp';
};

const searchInput =
  document.querySelector('form.search input[name="keyword"]');

if (searchInput) {
  searchInput.value = qs('keyword') || '';
}

renderHeader();
renderMypageNav();
