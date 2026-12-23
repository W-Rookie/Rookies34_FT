if (auth.isLoggedIn()) location.href = 'index.jsp';

document.getElementById('login-form').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target;
  const res = await api.login(f.login_id.value.trim(), f.password.value);

  if (res.code === 'user') {
    auth.setToken(res.token);
    location.href = safeRedirect(qs('redirect'));
  } else if (res.code === 'seller') {
    auth.setToken(res.token);
    location.href = 'seller/index.jsp'; 
  } else {
    document.getElementById('login-error').textContent = '아이디 또는 비밀번호를 확인해 주세요.';
  }
};
