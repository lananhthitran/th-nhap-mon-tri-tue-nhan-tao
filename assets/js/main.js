// Chức năng chung cho toàn bộ website

// Tự điền năm hiện tại ở chân trang
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
