// =====================================================
// reauth.js — 중요 페이지 비밀번호 재확인 화면 (구매자·판매자 공용)
//
// - 비밀번호가 맞는지는 서버만 판단한다. (POST /api/me, POST /api/seller/profile)
// - 비밀번호는 요청에 한 번 쓰고 입력칸에서 바로 지운다. 저장·로그 출력 없음.
// - 새로고침, URL 직접 접근, 로그아웃 시 다시 확인해야 한다.
// =====================================================
const Reauth = (function () {
  'use strict';

  // 화면별 기존 CSS 클래스 재사용
  const THEME = {
    buyer: { form: 'form narrow box', row: 'inline', toggle: 'btn', msg: 'field-msg err', actions: 'btn-row', cancel: 'btn', submit: 'btn btn-primary' },
    seller: { form: 'panel', row: '', toggle: 'subtle-btn', msg: 'msg', actions: '', cancel: 'subtle-btn', submit: '' },
  };

  const MESSAGE = {
    empty: '현재 비밀번호를 입력해 주세요.',
    failed: '확인하지 못했습니다. 비밀번호가 맞지 않거나 로그인이 만료되었습니다.',
    error: '서버에서 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // 재확인 화면 생성
  //   area           'buyer' | 'seller'
  //   box            재확인 화면을 넣을 요소
  //   content        확인 전까지 숨길 요소
  //   description    안내 문구
  //   getLoginToken  현재 로그인 토큰을 돌려주는 함수
  //   onUnauthorized 비로그인 처리
  //   verify         async (password) => 서버가 성공으로 응답하면 true, 거부하면 false
  //                  통신·서버 오류는 예외 발생
  //   onSuccess      성공 후 실행 (선택)
  //   onCancel       취소 버튼 처리
  function create(options) {
    const theme = THEME[options.area];
    const { box, content } = options;
    let unlockedToken = null; // 화면을 연 시점의 로그인 토큰

    const form = el('form', theme.form);
    form.method = 'post';
    form.noValidate = true;

    const inputId = `reauth-password-${options.area}`;
    const label = el('label', '', '현재 비밀번호');
    label.htmlFor = inputId;

    const input = el('input');
    input.type = 'password';
    input.id = inputId;
    input.autocomplete = 'current-password';

    const toggle = el('button', theme.toggle, '표시');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', '비밀번호 표시');

    const row = el('div', theme.row);
    row.append(input, ' ', toggle);

    const msg = el('p', theme.msg);
    msg.setAttribute('role', 'alert');

    const cancel = el('button', theme.cancel, '취소');
    cancel.type = 'button';
    const submit = el('button', theme.submit, '확인');
    submit.type = 'submit';
    const actions = el('div', theme.actions);
    actions.append(cancel, ' ', submit);

    form.append(el('h3', '', '비밀번호 재확인'), el('p', '', options.description), label, row, msg, actions);
    box.replaceChildren(form);

    function setVisible(visible) {
      input.type = visible ? 'text' : 'password';
      toggle.textContent = visible ? '숨김' : '표시';
      toggle.setAttribute('aria-label', visible ? '비밀번호 숨김' : '비밀번호 표시');
    }

    function resetForm() {
      input.value = '';
      setVisible(false);
      msg.textContent = '';
    }

    // 중요 정보를 숨기고 재확인 화면 표시
    function show() {
      unlockedToken = null;
      resetForm();
      content.hidden = true;
      box.hidden = false;
      // 비로그인 상태로 직접 접근한 경우 로그인 화면으로 이동
      if (!options.getLoginToken()) options.onUnauthorized();
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (submit.disabled) return;
      if (!input.value) {
        msg.textContent = MESSAGE.empty;
        input.focus();
        return;
      }

      const loginToken = options.getLoginToken();
      if (!loginToken) {
        options.onUnauthorized();
        return;
      }

      const password = input.value;
      resetForm(); // 결과와 상관없이 입력값 즉시 삭제
      submit.disabled = true;
      try {
        // 서버가 성공(true)으로 응답한 경우에만 화면을 연다
        if (await options.verify(password) !== true) {
          msg.textContent = MESSAGE.failed;
          input.focus();
          return;
        }
        unlockedToken = loginToken;
        box.hidden = true;
        content.hidden = false;
        if (options.onSuccess) options.onSuccess();
      } catch (err) {
        msg.textContent = MESSAGE.error;
      } finally {
        submit.disabled = false;
      }
    });

    toggle.addEventListener('click', () => setVisible(input.type === 'password'));
    cancel.addEventListener('click', function () {
      resetForm();
      options.onCancel();
    });

    // 뒤로가기로 이전 화면이 복원되면 처음부터 다시 확인
    window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
    // 다른 탭에서 로그아웃하거나 계정이 바뀌면 열려 있던 중요 정보를 닫음
    window.addEventListener('storage', () => {
      if (unlockedToken && unlockedToken !== options.getLoginToken()) location.reload();
    });

    return { show };
  }

  return Object.freeze({ create });
})();
