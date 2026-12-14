/* Custom dropdown faces, synced with the native selects. */
(function () {
  'use strict';

  var CHEVRON = '<svg class="ic cselect-chevron" viewBox="0 0 16 16" aria-hidden="true">' +
    '<path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function closeAll(except) {
    document.querySelectorAll('.cselect.open').forEach(function (wrap) {
      if (wrap === except) return;
      wrap.classList.remove('open');
      wrap.querySelector('.cselect-list').hidden = true;
    });
  }

  function syncFace(wrap) {
    var select = wrap.querySelector('select');
    var label = wrap.querySelector('.cselect-label');
    var opt = select.options[select.selectedIndex];
    label.textContent = opt ? opt.textContent : '';
    label.classList.toggle('is-placeholder', !!opt && opt.value === '' && opt.disabled !== true && select.value === '');
    wrap.querySelectorAll('.cselect-option').forEach(function (li, i) {
      li.classList.toggle('is-selected', i === select.selectedIndex);
    });
  }

  function choose(wrap, index) {
    var select = wrap.querySelector('select');
    if (index < 0 || index >= select.options.length) return;
    if (select.options[index].disabled) return;
    if (select.selectedIndex !== index) {
      select.selectedIndex = index;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    syncFace(wrap);
    closeAll();
  }

  function build(select) {
    if (select.closest('.cselect')) return;

    var wrap = document.createElement('div');
    wrap.className = 'cselect';
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    select.classList.add('cselect-native');

    var face = document.createElement('button');
    face.type = 'button';
    face.className = 'cselect-face';
    face.tabIndex = -1;
    face.setAttribute('aria-hidden', 'true');
    face.innerHTML = '<span class="cselect-label"></span>' + CHEVRON;
    wrap.appendChild(face);

    var list = document.createElement('ul');
    list.className = 'cselect-list';
    list.hidden = true;
    list.setAttribute('aria-hidden', 'true');
    Array.prototype.forEach.call(select.options, function (opt, i) {
      var li = document.createElement('li');
      li.className = 'cselect-option' + (opt.disabled ? ' is-disabled' : '');
      li.textContent = opt.textContent;
      li.addEventListener('click', function () { choose(wrap, i); });
      list.appendChild(li);
    });
    wrap.appendChild(list);

    syncFace(wrap);
    select.addEventListener('change', function () { syncFace(wrap); });

    var form = select.closest('form');
    if (form && !form.dataset.cselectReset) {
      form.dataset.cselectReset = '1';
      form.addEventListener('reset', function () {
        setTimeout(function () {
          form.querySelectorAll('.cselect').forEach(syncFace);
        }, 0);
      });
    }

    face.addEventListener('click', function () {
      if (wrap.classList.contains('open')) { closeAll(); return; }
      closeAll(wrap);
      wrap.classList.remove('drop-up');
      list.hidden = false;
      var r = face.getBoundingClientRect();
      var h = Math.min(list.scrollHeight, 240);
      if (r.bottom + 8 + h > window.innerHeight && r.top - 8 - h > 0) {
        wrap.classList.add('drop-up');
      }
      wrap.classList.add('open');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.field select').forEach(build);

    document.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.cselect')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  });
})();
