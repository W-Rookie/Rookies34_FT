function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(value) {
  try {
    const url = new URL(String(value ?? ''), location.href);
    return ['http:', 'https:'].includes(url.protocol) ? String(value ?? '') : '#';
  } catch (e) {
    return '#';
  }
}

function sanitizeHtml(value) {
  if (typeof DOMPurify === 'undefined') return escapeHtml(value);

  return DOMPurify.sanitize(String(value ?? ''), {
    ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 's', 'br', 'hr', 'p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a', 'img'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'width', 'height', 'colspan', 'rowspan'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false
  });
}

function won(n) {
  return Number(n || 0).toLocaleString('ko-KR') + '원';
}

function salePrice(price, rate) {
  return Math.floor(
    Number(price) * (100 - Number(rate || 0)) / 100
  );
}

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

const TOKEN_KEY = 'access_token';

const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
  isLoggedIn: () => !!localStorage.getItem(TOKEN_KEY),
};

function goLogin() {
  const back = encodeURIComponent(
    location.pathname.split('/').pop() + location.search
  );

  location.href = `login.jsp?redirect=${back}`;
}

function requireLogin() {
  if (!auth.isLoggedIn()) {
    goLogin();

   
    throw new Error('login required');
  }
}

function safeRedirect(target) {
  
  try {
    const url = new URL(target || 'index.jsp', location.href);
    if (['http:', 'https:'].includes(url.protocol) && url.origin === location.origin) {
      return url.href;
    }
  } catch (e) {
    
  }

  return 'index.jsp';
}

const PLACEHOLDER = 'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="100%" height="100%" fill="#eee"/></svg>'
  );

function imgTag(src, alt) {
  const checked = src ? safeUrl(src) : '#';
  const imageSrc = checked === '#' ? PLACEHOLDER : checked;

  return `<img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(alt)}" onerror="this.onerror=null;this.src='${PLACEHOLDER}'">`;
}

function productCard(p) {
  const rate = Number(p.discount_rate) || 0;

  return `
    <a class="card" href="product.jsp?id=${encodeURIComponent(p.product_id)}">
      <div class="card-img">${imgTag(p.thumbnail, p.name)}</div>
      <p class="card-name">${escapeHtml(p.name)}</p>
      <p class="card-price">
        ${rate > 0 ? `<span class="rate">${rate}%</span>` : ''}
        <b>${won(salePrice(p.price, rate))}</b>
        ${rate > 0 ? `<del>${won(p.price)}</del>` : ''}
      </p>
    </a>`;
}

function renderProductGrid(el, products) {
  el.innerHTML = products.length
    ? products.map(productCard).join('')
    : '<p class="empty">상품이 없습니다.</p>';
}

const PAGE_SIZE = 20;
const SMALL_PAGE_SIZE = 10;

function renderPagination(
  el,
  currentPage,
  totalCount,
  onMove,
  pageSize = PAGE_SIZE
) {
  
  el.replaceChildren();

  const totalPages = Math.max(
    1,
    Math.ceil(Number(totalCount || 0) / pageSize)
  );

  if (totalPages <= 1) {
    return;
  }

  const current = Math.max(
    1,
    Math.min(Number(currentPage) || 1, totalPages)
  );

  const startPage = Math.max(
    1,
    Math.min(current - 2, totalPages - 4)
  );

  const endPage = Math.min(
    totalPages,
    startPage + 4
  );

  function addButton(
    text,
    targetPage,
    className,
    disabled,
    active,
    ariaLabel
  ) {
    const btn = document.createElement('button');

    btn.type = 'button';
    btn.textContent = text;
    btn.className = className;
    btn.disabled = disabled;

    btn.setAttribute('aria-label', ariaLabel);

    if (active) {
      btn.classList.add('active');
      btn.setAttribute('aria-current', 'page');
    }

    if (!disabled) {
      btn.addEventListener('click', function () {
        onMove(targetPage);
      });
    }

    el.appendChild(btn);
  }

  const isFirst = current === 1;
  const isLast = current === totalPages;

  addButton(
    '«',
    1,
    'nav-btn',
    isFirst,
    false,
    '첫 페이지'
  );

  addButton(
    '‹',
    current - 1,
    'nav-btn',
    isFirst,
    false,
    '이전 페이지'
  );

  for (let p = startPage; p <= endPage; p++) {
    addButton(
      String(p),
      p,
      'page-btn',
      p === current,
      p === current,
      p + '페이지'
    );
  }

  addButton(
    '›',
    current + 1,
    'nav-btn',
    isLast,
    false,
    '다음 페이지'
  );

  addButton(
    '»',
    totalPages,
    'nav-btn',
    isLast,
    false,
    '마지막 페이지'
  );
}

function assertOk(res, failMessage) {
  if (!res || res.code !== 'ok') {
    alert(failMessage || '요청을 처리하지 못했습니다.');
    return false;
  }

  return true;
}


const LABEL = {
  
  orderStatus: {
    PAID: '결제완료',
    SHIPPING: '배송중',
    DELIVERED: '배송완료',      
    COMPLETED: '배송완료',      
    PENDING: '결제 대기',       
    CANCELED: '취소',
    WAITING: '신청 처리중'
  },

  payment: {
    CARD: '신용카드',
    BANK_TRANSFER: '계좌이체',
    VIRTUAL_ACCOUNT: '가상계좌'
  },

  storage: {
    ROOM: '상온',
    COLD: '냉장',
    FROZEN: '냉동'
  },

  listType: {
    BEST: '베스트',
    NEW: '신상품',
    SALE: '알뜰쇼핑',
    BENEFIT: '특가/혜택',
    CATEGORY: '카테고리'
  },

  couponStatus: {
    AVAILABLE: '사용 가능',
    USED: '사용 완료',
    EXPIRED: '기간 만료'
  },

  pointType: {
    POINT: '적립금'
  },

  requestType: {
    CANCEL: '취소',
    RETURN: '반품',
    EXCHANGE: '교환'
  },

  reasonType: {
    CHANGE_MIND: '단순 변심',
    DEFECT: '상품 불량',
    WRONG_ITEM: '오배송',
    DELAY: '배송 지연',
    ETC: '기타'
  },

  claimStatus: {
    REQUESTED: '접수',
    COMPLETED: '처리 완료',
    REJECTED: '반려'
  },

  faqCategory: {
    MEMBER: '회원',
    ORDER: '주문/결제',
    DELIVERY: '배송',
    CANCEL: '취소/교환/반품',
    COUPON: '쿠폰/적립금',
    ETC: '기타'
  },

  inquiryCategory: {
    ORDER: '주문/결제',
    DELIVERY: '배송',
    CANCEL: '취소/교환/반품',
    MEMBER: '회원',
    ETC: '기타'
  },

  gender: {
    MALE: '남자',
    FEMALE: '여자',
    NONE: '선택안함'
  }
};

const CLAIMABLE = {
  PAID: ['CANCEL'],
  COMPLETED: ['RETURN', 'EXCHANGE'],
  DELIVERED: ['RETURN', 'EXCHANGE']
};

const normStatus = (s) =>
  (s ? String(s).toUpperCase() : s);

const CATEGORIES = [
  { id: 901, name: '채소' },
  { id: 902, name: '과일·견과·쌀' },
  { id: 903, name: '수산·해산·건어물' },
  { id: 904, name: '정육·가공육·달걀' },
  { id: 905, name: '국·반찬·메인요리' },
  { id: 906, name: '유제품' },
  { id: 907, name: '친환경' }
];

function renderMypageNav() {
  const el = document.getElementById('mypage-nav');

  if (!el) return;

  const menus = [
    ['mypage-orders.jsp', '주문 내역'],
    ['mypage-claims.jsp', '취소·반품·교환 내역'],
    ['mypage-frequent.jsp', '자주 구매'],
    ['mypage-coupons.jsp', '쿠폰'],
    ['mypage-points.jsp', '적립금'],
    ['mypage-reviews.jsp', '후기'],
    ['mypage-inquiries.jsp', '상품 문의'],
    ['mypage-addresses.jsp', '배송지 관리'],
    ['mypage-profile.jsp', '회원 정보 관리']
  ];

  const now = location.pathname.split('/').pop();

  el.innerHTML = '<h3>마이페이지</h3>' +
    menus.map(([href, name]) =>
      `<a href="${href}" class="${href === now ? 'active' : ''}">${name}</a>`
    ).join('');
}

function renderTabs(el, options, current, onSelect) {
  el.innerHTML = Object.entries(options)
    .map(([value, label]) =>
      `<button type="button" class="tab ${value === current ? 'active' : ''}" data-value="${value}">${label}</button>`
    )
    .join('');

  el.onclick = (e) => {
    const v = e.target.dataset.value;

    if (v === undefined) return;

    el.querySelectorAll('.tab').forEach((t) =>
      t.classList.toggle('active', t === e.target)
    );

    onSelect(v);
  };
}

function optionsHtml(options, selected) {
  return Object.entries(options)
    .map(([v, label]) =>
      `<option value="${v}" ${v === selected ? 'selected' : ''}>${label}</option>`
    )
    .join('');
}