(function () {
  'use strict';

  function buildUnlockedToc(event) {
    const decryptedElement = event.detail && event.detail.element;
    const postBody = (decryptedElement && decryptedElement.closest('.post-body'))
      || document.querySelector('.post-body');
    const tocWrap = document.querySelector('.post-toc-wrap');
    if (!postBody || !tocWrap) return;

    const headings = Array.from(postBody.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]'));
    if (!headings.length) return;

    const roots = [];
    const stack = [];
    headings.forEach((heading) => {
      const level = Number(heading.tagName.slice(1));
      const node = { heading, level, children: [], number: '' };
      while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
      const parent = stack[stack.length - 1];
      if (parent) {
        node.number = `${parent.number}.${parent.children.length + 1}`;
        parent.children.push(node);
      } else {
        node.number = String(roots.length + 1);
        roots.push(node);
      }
      stack.push(node);
    });

    function renderNodes(nodes, depth) {
      const list = document.createElement(depth === 0 ? 'ol' : 'ol');
      list.className = depth === 0 ? 'nav' : 'nav-child';
      nodes.forEach((node) => {
        const item = document.createElement('li');
        item.className = `nav-item nav-level-${node.level}`;
        const link = document.createElement('a');
        link.className = 'nav-link';
        link.href = `#${encodeURIComponent(node.heading.id)}`;
        const number = document.createElement('span');
        number.className = 'nav-number';
        number.textContent = `${node.number}.`;
        const label = document.createElement('span');
        label.className = 'nav-text';
        label.textContent = node.heading.textContent.trim();
        link.append(number, document.createTextNode(' '), label);
        item.appendChild(link);
        if (node.children.length) item.appendChild(renderNodes(node.children, depth + 1));
        list.appendChild(item);
      });
      return list;
    }

    const toc = document.createElement('div');
    toc.className = 'post-toc animated';
    toc.appendChild(renderNodes(roots, 0));
    tocWrap.replaceChildren(toc);

    const sidebarInner = document.querySelector('.sidebar-inner');
    if (sidebarInner) {
      sidebarInner.classList.add('sidebar-nav-active', 'sidebar-toc-active');
      sidebarInner.classList.remove('sidebar-overview-active');
    }
    if (window.NexT && NexT.utils) {
      NexT.utils.registerSidebarTOC();
      NexT.utils.updateSidebarPosition();
      NexT.utils.activateSidebarPanel(0);
    }
  }

  window.addEventListener('hexo-blog-decrypt', buildUnlockedToc);

  const messages = [
    '嗨，欢迎来逛博客！',
    'Crypto + Pwn，继续加油喵！',
    '解锁文章后，可以用侧边目录跳转章节。'
  ];
  let messageIndex = 0;
  let hideMessageTimer;

  function showMessage(text) {
    const bubble = document.querySelector('#desk-pet .desk-pet-bubble');
    if (!bubble) return;
    bubble.textContent = text;
    bubble.hidden = false;
    clearTimeout(hideMessageTimer);
    hideMessageTimer = setTimeout(() => { bubble.hidden = true; }, 5500);
  }

  function createDeskPet() {
    if (document.getElementById('desk-pet')) return;
    const pet = document.createElement('aside');
    pet.id = 'desk-pet';
    pet.setAttribute('aria-label', '博客桌宠');
    pet.innerHTML = `
      <div class="desk-pet-bubble" role="status" hidden></div>
      <button class="desk-pet-collapse" type="button" aria-label="收起桌宠" title="收起">−</button>
      <button class="desk-pet-character" type="button" aria-label="和桌宠互动" title="和桌宠互动">
        <svg viewBox="0 0 100 96" aria-hidden="true">
          <path class="desk-pet-tail" d="M72 76 C94 76 94 55 83 51" fill="none" stroke="#d97742" stroke-width="8" stroke-linecap="round"/>
          <ellipse cx="54" cy="72" rx="27" ry="20" fill="#efaa69"/>
          <path d="M27 32 29 8 48 23M54 23 73 8 76 34" fill="#efaa69" stroke="#cf7848" stroke-width="3" stroke-linejoin="round"/>
          <path d="m33 28 1-12 10 10m18-1 10-11 1 15" fill="#f6c4ad"/>
          <circle cx="52" cy="46" r="29" fill="#f3b878"/>
          <path d="M28 37q8-18 24-17M54 20q17 2 25 20" fill="none" stroke="#fff0dc" stroke-width="7" stroke-linecap="round"/>
          <ellipse cx="42" cy="46" rx="2.8" ry="4" fill="#45342c"/><ellipse cx="63" cy="46" rx="2.8" ry="4" fill="#45342c"/>
          <path d="m50 54 4 0-2 3z" fill="#9a5547"/><path d="M52 57q-5 6-9 1m9-1q5 6 9 1" fill="none" stroke="#754b42" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M36 54 24 52m13 6-12 2m39-6 12-2m-13 6 12 2" stroke="#fff7ec" stroke-width="1.5" stroke-linecap="round"/>
          <ellipse cx="43" cy="77" rx="7" ry="4" fill="#fff0df"/><ellipse cx="66" cy="77" rx="7" ry="4" fill="#fff0df"/>
        </svg>
      </button>`;
    const restore = document.createElement('button');
    restore.id = 'desk-pet-restore';
    restore.type = 'button';
    restore.setAttribute('aria-label', '展开桌宠');
    restore.title = '展开桌宠';
    restore.textContent = '🐾';
    document.body.append(pet, restore);

    pet.querySelector('.desk-pet-character').addEventListener('click', () => {
      showMessage(messages[messageIndex % messages.length]);
      messageIndex += 1;
    });
    pet.querySelector('.desk-pet-collapse').addEventListener('click', () => {
      pet.hidden = true;
      restore.hidden = false;
    });
    restore.addEventListener('click', () => {
      pet.hidden = false;
      restore.hidden = true;
      showMessage(messages[messageIndex % messages.length]);
    });
    setTimeout(() => showMessage(messages[0]), 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createDeskPet, { once: true });
  } else {
    createDeskPet();
  }
})();
