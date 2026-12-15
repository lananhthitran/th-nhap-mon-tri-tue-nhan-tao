// ===== 1. Ẩn / hiện bài tập chẵn, lẻ =====
const buttons = document.querySelectorAll(".filter-bar button");
const exercises = document.querySelectorAll(".exercise");

function filterExercises(type) {
  exercises.forEach(function (item) {
    // Xác định mức độ từ tag trong activity-head
    let level = "";
    if (item.querySelector(".tag-basic")) level = "basic";
    if (item.querySelector(".tag-advanced")) level = "advanced";

    let show = true;
    if (type === "basic") show = level === "basic";
    if (type === "advanced") show = level === "advanced";

    item.classList.toggle("hidden", !show);

    // Ẩn / hiện mục tương ứng trong outline
    const li = document.querySelector('#outline li[data-target="' + item.id + '"]');
    if (li) li.classList.toggle("hidden", !show);
  });
  updateActive();
}

buttons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    buttons.forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
    filterExercises(btn.dataset.filter);
  });
});

// ===== 2. Outline bên trái (tự tạo từ các section có data-outline) =====
const spyList = []; // [{ el, link }] theo thứ tự trong trang

function buildOutline() {
  const nav = document.getElementById("outline");
  if (!nav) return;

  const ul = document.createElement("ul");

  document.querySelectorAll("section[data-outline]").forEach(function (section) {
    const li = document.createElement("li");
    li.className = "outline-item";
    li.dataset.target = section.id;

    const a = document.createElement("a");
    a.href = "#" + section.id;
    a.textContent = section.dataset.outline;
    li.appendChild(a);
    spyList.push({ el: section, link: a, item: li });

    // Các bước con (Bước 1, Bước 2, ...)
    const steps = section.querySelectorAll(".step h4");
    if (steps.length) {
      const sub = document.createElement("ul");
      sub.className = "outline-sub";
      steps.forEach(function (h4, i) {
        const step = h4.parentElement;
        if (!step.id) step.id = section.id + "-bai" + (i + 1);

        const subLi = document.createElement("li");
        const subA = document.createElement("a");
        subA.href = "#" + step.id;
        subA.textContent = h4.textContent;
        subLi.appendChild(subA);
        sub.appendChild(subLi);
        spyList.push({ el: step, link: subA, item: li });
      });
      li.appendChild(sub);
    }
    ul.appendChild(li);
  });

  nav.appendChild(ul);
}

// Đánh dấu mục đang đọc
function updateActive() {
  let current = null;
  spyList.forEach(function (s) {
    if (s.el.offsetParent === null) return; // đang bị ẩn
    if (s.el.getBoundingClientRect().top <= 150) current = s;
  });

  document.querySelectorAll("#outline a.active").forEach(function (a) { a.classList.remove("active"); });
  document.querySelectorAll("#outline li.open").forEach(function (li) { li.classList.remove("open"); });

  if (current) {
    current.link.classList.add("active");
    current.item.classList.add("open");
  }
}

buildOutline();
window.addEventListener("scroll", updateActive);
updateActive();

// ===== 3. Khung prompt có thanh tiêu đề + nút "Sao chép" =====
const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

// Chép văn bản; có dự phòng khi mở file trực tiếp (không có clipboard API)
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise(function (resolve, reject) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    ok ? resolve() : reject();
  });
}

document.querySelectorAll("pre.prompt").forEach(function (pre) {
  const box = document.createElement("div");
  box.className = "prompt-box";
  pre.parentNode.insertBefore(box, pre);

  const bar = document.createElement("div");
  bar.className = "prompt-bar";
  bar.innerHTML = '<span class="label">Prompt</span>';

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "copy-btn";
  btn.innerHTML = COPY_ICON + " Sao chép";
  btn.addEventListener("click", function () {
    copyText(pre.innerText).then(function () {
      btn.classList.add("copied");
      btn.innerHTML = CHECK_ICON + " Đã chép!";
      setTimeout(function () {
        btn.classList.remove("copied");
        btn.innerHTML = COPY_ICON + " Sao chép";
      }, 1800);
    });
  });

  bar.appendChild(btn);
  box.appendChild(bar);
  box.appendChild(pre);
});

document.querySelectorAll("pre.textdata").forEach(function (pre) {
  const box = document.createElement("div");
  box.className = "prompt-box";
  pre.parentNode.insertBefore(box, pre);

  const bar = document.createElement("div");
  bar.className = "prompt-bar";
  bar.innerHTML = '<span class="label">Data</span>';

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "copy-btn";
  btn.innerHTML = COPY_ICON + " Sao chép";
  btn.addEventListener("click", function () {
    copyText(pre.innerText).then(function () {
      btn.classList.add("copied");
      btn.innerHTML = CHECK_ICON + " Đã chép!";
      setTimeout(function () {
        btn.classList.remove("copied");
        btn.innerHTML = COPY_ICON + " Sao chép";
      }, 1800);
    });
  });

  bar.appendChild(btn);
  box.appendChild(bar);
  box.appendChild(pre);
});

// ===== 4. Tổng thời gian các hoạt động đã tick =====
const checks = document.querySelectorAll(".activity-check");
const timeTotal = document.getElementById("timeTotal");
const selectBasic = document.getElementById("selectBasic");
const selectAdvanced = document.getElementById("selectAdvanced");

// Lấy mức độ của một hoạt động từ tag trong activity-head
function getLevel(section) {
  if (section.querySelector(".tag-basic")) return "basic";
  if (section.querySelector(".tag-advanced")) return "advanced";
  return "";
}

// Danh sách checkbox theo mức độ
function checksOf(level) {
  return Array.from(checks).filter(function (cb) {
    return getLevel(cb.closest(".activity")) === level;
  });
}

function updateTotalTime() {
  let min = 0;
  let max = 0;

  checks.forEach(function (cb) {
    const section = cb.closest(".activity");

    // Gạch ngang dòng outline nếu hoạt động chưa được tick
    const li = document.querySelector('#outline li[data-target="' + section.id + '"]');
    if (li) li.classList.toggle("unchecked", !cb.checked);

    if (!cb.checked) return;
    min += parseInt(section.dataset.timeMin, 10) || 0;
    max += parseInt(section.dataset.timeMax, 10) || 0;
  });

  if (max === 0) {
    timeTotal.textContent = "00 minute";
  } else if (min === max) {
    timeTotal.textContent = min + " minutes";
  } else {
    timeTotal.textContent = min + " minutes - " + max + " minutes";
  }
}

// Đồng bộ trạng thái 2 nút "Chọn tất cả" theo các checkbox con
function syncSelectAll() {
  [[selectBasic, "basic"], [selectAdvanced, "advanced"]].forEach(function (pair) {
    const box = pair[0];
    const list = checksOf(pair[1]);
    box.checked = list.length > 0 && list.every(function (cb) { return cb.checked; });
  });
}

// Tick từng hoạt động
checks.forEach(function (cb) {
  cb.addEventListener("change", function () {
    updateTotalTime();
    syncSelectAll();
  });
});

// Tick "Chọn tất cả" -> tick / bỏ tick toàn bộ nhóm tương ứng
function bindSelectAll(box, level) {
  box.addEventListener("change", function () {
    checksOf(level).forEach(function (cb) { cb.checked = box.checked; });
    updateTotalTime();
  });
}
bindSelectAll(selectBasic, "basic");
bindSelectAll(selectAdvanced, "advanced");

updateTotalTime();
syncSelectAll();

// ===== 5. Bấm vào ảnh để phóng to =====
const lightbox = document.createElement("div");
lightbox.className = "lightbox";
lightbox.innerHTML = "<img alt=''>";
document.body.appendChild(lightbox);

const lightboxImg = lightbox.querySelector("img");

document.querySelectorAll("img.zoomable").forEach(function (img) {
  img.addEventListener("click", function () {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add("open");
  });
});

// Bấm vào nền hoặc nhấn Esc để đóng
lightbox.addEventListener("click", function () {
  lightbox.classList.remove("open");
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") lightbox.classList.remove("open");
});
