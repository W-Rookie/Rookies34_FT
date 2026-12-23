const USE_MOCK = false;

async function request(method, path, { query, body, form, passwordCheck } = {}) {
  
  const params = new URLSearchParams();
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.append(k, v);
  });
  const qsStr = params.toString() ? `?${params}` : '';

  if (USE_MOCK) {
    const mres = await mockRequest(method, path, query || {}, body || formToObject(form));
    if (mres && mres.__status === 401) return handleUnauthorized();
    return mres;
  }

  const headers = {};
  const token = auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form; 
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`/api${path}${qsStr}`, { method, headers, body: payload });

  if (passwordCheck) {
    if (res.status >= 500 || res.status === 404 || res.status === 405) throw new Error('HTTP ' + res.status);
    if (!res.ok) return { code: 'no' };
  }
  if (res.status === 401) return handleUnauthorized();
  try {
    return await res.json();
  } catch {
    return { code: 'no' };
  }
}

function handleUnauthorized() {
  auth.clear();
  alert('로그인이 필요합니다.');
  const back = encodeURIComponent(location.pathname.split('/').pop() + location.search);
  location.href = `login.jsp?redirect=${back}`;
  return { code: 'no' };
}

function formToObject(form) {
  if (!form) return undefined;
  const obj = {};
  for (const [k, v] of form.entries()) {
    if (k in obj) obj[k] = [].concat(obj[k], v); 
    else obj[k] = v;
  }
  return obj;
}

const enc = encodeURIComponent;

const api = {
  
  login: (login_id, password) => request('POST', '/auth/login', { body: { login_id, password } }),
  
  checkId: (login_id) => request('GET', '/auth/check-id', { query: { login_id } }),
  signup: (data) => request('POST', '/users', { body: data }),

  findIdSendSms: (name, phone) => request('POST', '/auth/find-id/sms', { body: { name, phone } }),
  findIdVerifySms: (name, phone, verify_code) => request('POST', '/auth/find-id/sms/verify', { body: { name, phone, verify_code } }),
  findIdSendEmail: (name, email) => request('POST', '/auth/find-id/email', { body: { name, email } }),
  findIdVerifyEmail: (name, email, verify_code) => request('POST', '/auth/find-id/email/verify', { body: { name, email, verify_code } }),

  pwSendSms: (login_id, name, phone) => request('POST', '/auth/password-reset/sms', { body: { login_id, name, phone } }),
  pwVerifySms: (login_id, phone, verify_code) => request('POST', '/auth/password-reset/sms/verify', { body: { login_id, phone, verify_code } }),
  pwSendEmail: (login_id, name, email) => request('POST', '/auth/password-reset/email', { body: { login_id, name, email } }),
  pwVerifyEmail: (login_id, email, verify_code) => request('POST', '/auth/password-reset/email/verify', { body: { login_id, email, verify_code } }),
  pwReset: (reset_token, new_password) => request('PUT', '/auth/password-reset', { body: { reset_token, new_password} }),

  getProducts: ({ list_type, category_id, sort, page }) =>
    request('GET', '/products', { query: { list_type, category_id, sort, page } }),
  searchProducts: ({ keyword, sort, page }) =>
    request('GET', '/products/search', { query: { keyword, sort, page } }),
  getProduct: (id) => request('GET', `/products/${enc(id)}`),
  getReviews: (id, page) => request('GET', `/products/${enc(id)}/reviews`, { query: { page } }),
  
  getProductInquiries: (id, page) => request('GET', `/products/${enc(id)}/inquiries`, { query: { page } }),
  createProductInquiry: (id, { title, content, is_secret }) =>
    request('POST', `/products/${enc(id)}/inquiries`, { body: { title, content, is_secret } }),

  getCart: () => request('GET', '/cart'),
  addCartItem: (product_id, quantity, option_id) =>
    request('POST', '/cart/items', { body: { product_id, quantity, option_id } }),
  updateCartItem: (cartItemId, quantity) => request('PATCH', `/cart/items/${enc(cartItemId)}`, { body: { quantity } }),
  deleteCartItems: (cart_item_ids) => request('DELETE', '/cart/items', { body: { cart_item_ids } }),
  setCartAddress: (address_id) => request('PUT', '/cart/shipping-address', { body: { address_id } }),
  

  
  checkout: (cart_item_ids) => request('POST', '/orders/checkout', { body: { cart_item_ids } }),
  createOrder: (data) => request('POST', '/orders', { body: data }),          
  confirmOrder: (data) => request('POST', '/orders/confirm', { body: data }),   
  getOrders: ({ period, keyword, page }) => request('GET', '/orders', { query: { period, keyword, page } }),
  getOrder: (orderId) => request('GET', `/orders/${enc(orderId)}`),
  createClaim: (orderId, formData) => request('POST', `/orders/${enc(orderId)}/claims`, { form: formData }),
  getClaims: (page) => request('GET', '/me/claims', { query: { page } }),

  
  getFrequentProducts: (page) => request('GET', '/me/frequent-products', { query: { page } }),
  getCoupons: (status) => request('GET', '/me/coupons', { query: { status } }),
  getPoints: (type, page) => request('GET', '/me/points', { query: { type, page } }),
  getMyProductInquiries: (page) => request('GET', '/me/product-inquiries', { query: { page } }),
  addAddress: (data) => request('POST', '/me/addresses', { body: data }),
  updateAddress: (addressId, data) => request('PUT', `/me/addresses/${enc(addressId)}`, { body: data }),
  deleteAddress: (addressId) => request('DELETE', `/me/addresses/${enc(addressId)}`),
  getProfile: (password) => request('POST', '/me', { body: { password }, passwordCheck: true }),
  updateMe: (data) => request('PUT', '/me', { body: data }),
  changePassword: (current_password, new_password) =>
    request('PUT', '/me/password', { body: { current_password, new_password } }),

  createReview: (formData) => request('POST', '/reviews', { form: formData }),
  
  getNotices: (page) => request('GET', '/notices', { query: { page } }),
  getNotice: (id) => request('GET', `/notices/${enc(id)}`),
  getFaqs: (category, page) => request('GET', '/faqs', { query: { category, page } }),
  createInquiry: (formData) => request('POST', '/inquiries', { form: formData }),
  getInquiries: (page) => request('GET', '/inquiries', { query: { page } }),
  getInquiry: (id) => request('GET', `/inquiries/${enc(id)}`),

  getCategories: () => request('GET', '/categories'),                   
  getMe: () => request('GET', '/me'),                                   
  getAddresses: () => request('GET', '/me/addresses'),                  
  getMyReviews: (page) => request('GET', '/me/reviews', { query: { page } }),                   
  getWritableReviews: (page) => request('GET', '/me/reviews/writable', { query: { page } }),    
};
