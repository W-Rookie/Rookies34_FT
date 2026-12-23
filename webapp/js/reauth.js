const Reauth = (function () {
  'use strict';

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

  function create(options) {
    const theme = THEME[options.area];
    const { box, content } = options;
    let unlockedToken = null; 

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

    function show() {
      unlockedToken = null;
      resetForm();
      content.hidden = true;
      box.hidden = false;
      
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
      resetForm(); 
      submit.disabled = true;
      try {
        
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

    
    window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
    
    window.addEventListener('storage', () => {
      if (unlockedToken && unlockedToken !== options.getLoginToken()) location.reload();
    });

    return { show };
  }

  return Object.freeze({ create });
})();
