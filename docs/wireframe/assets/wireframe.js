// Shared wireframe parts: review bar, header, footer, chatbot and demo interactions.
// Nothing is sent anywhere; every chatbot answer here is canned.
(() => {
  const PAGES = [
    ["index.html", "Trang chủ"],
    ["chup-anh.html", "Chụp ảnh"],
    ["bo-anh.html", "Chi tiết bộ ảnh"],
    ["khoa-hoc-ai.html", "Khóa học AI"],
    ["phan-mem.html", "Phần mềm"],
    ["lien-he.html", "Liên hệ"],
  ];
  const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 306 100" role="img" aria-label="HDMI"><path fill="currentColor" d="M0 0H15V42H57V0H72V100H57V78a21 21 0 0 0-42 0V100H0ZM87 0H107a50 50 0 0 1 0 100H87ZM102 15V85H107a35 35 0 0 0 0-70ZM171 0H270V100H255V28.5a13.5 13.5 0 0 0-27 0V100H213V28.5a13.5 13.5 0 0 0-27 0V100H171ZM286 36H301V100H286Z"/><circle cx="293.5" cy="12" r="12" style="fill: var(--accent)"/></svg>`;
  const here = document.body.dataset.page;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const current = (href) => (href === here ? ' aria-current="page"' : "");
  const link = (href, text) => `<li><a href="${href}"${current(href)}>${text}</a></li>`;

  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* may be blocked on file:// */ } },
  };

  /* ---------- Page frame ---------- */
  document.body.insertAdjacentHTML("afterbegin", `
    <div class="review"><div class="review-in">
      <strong>Wireframe</strong>
      <nav aria-label="Các trang wireframe">${PAGES.map(([h, t]) => `<a href="${h}"${current(h)}>${t}</a>`).join("")}</nav>
      <div class="review-tools">
        <label>Bảng màu
          <select id="palette">
            <option value="sang">Nền sáng, xanh đêm</option>
            <option value="rung">Xanh rừng, vàng mù tạt</option>
            <option value="man">Mận chín, hồng đào</option>
            <option value="troi">Xanh trời, cam san hô</option>
            <option value="lam">Xanh lam, vàng chanh</option>
          </select>
        </label>
        <span class="swatches" aria-hidden="true"><i></i><i></i><i></i></span>
        <label><input type="checkbox" id="notes"> Hiện ghi chú</label>
      </div>
    </div></div>`);

  $("#site-head").innerHTML = `
    <header class="site-head"><div class="wrap head-in">
      <ul>
        ${link("chup-anh.html", "Chụp ảnh")}
        ${link("khoa-hoc-ai.html", "Khóa học AI")}
        ${link("phan-mem.html", "Phần mềm")}
      </ul>
      <a class="logo" href="index.html" aria-label="Về trang chủ">${LOGO}</a>
      <button class="menu-btn" type="button" aria-expanded="false">Menu</button>
      <ul>
        <li><a href="index.html#gioi-thieu">Giới thiệu</a></li>
        ${link("lien-he.html", "Liên hệ")}
        <li><a class="btn" href="lien-he.html">Đặt lịch</a></li>
      </ul>
    </div></header>`;

  $("#site-foot").innerHTML = `
    <footer class="site-foot"><div class="wrap foot-in">
      <div class="stack">
        <h3>HDMI</h3>
        <p>Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế phần mềm.</p>
        <p>Khu vực nhận chụp, giờ trả lời tin nhắn</p>
      </div>
      <ul><li><h3>Dịch vụ</h3></li>${link("chup-anh.html", "Chụp ảnh")}${link("khoa-hoc-ai.html", "Khóa học AI")}${link("phan-mem.html", "Phần mềm")}</ul>
      <ul><li><h3>Liên hệ</h3></li><li>Số điện thoại, Zalo</li><li>Email</li><li>Facebook, Instagram</li></ul>
    </div></footer>`;

  const palette = $("#palette");
  const applyPalette = (v) => { document.documentElement.dataset.palette = v; palette.value = v; };
  const wanted = new URLSearchParams(location.search).get("mau") || store.get("wf-palette");
  applyPalette([...palette.options].some((o) => o.value === wanted) ? wanted : "sang");
  palette.addEventListener("change", () => { applyPalette(palette.value); store.set("wf-palette", palette.value); });

  const notes = $("#notes");
  const applyNotes = (on) => { document.body.classList.toggle("show-notes", on); notes.checked = on; };
  applyNotes(store.get("wf-notes") === "1");
  notes.addEventListener("change", () => { applyNotes(notes.checked); store.set("wf-notes", notes.checked ? "1" : "0"); });

  $(".menu-btn").addEventListener("click", (e) => {
    const open = document.body.classList.toggle("menu-open");
    e.currentTarget.setAttribute("aria-expanded", open);
    e.currentTarget.textContent = open ? "Đóng" : "Menu";
  });

  $$(".ph").forEach((el) => { el.setAttribute("role", "img"); el.setAttribute("aria-label", `Chỗ đặt ảnh: ${el.dataset.shot}`); });

  /* ---------- Slider: side arrows, dots centred at the bottom ---------- */
  const chevron = (d) => `<svg width="26" height="44" viewBox="0 0 26 44" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const slider = (box, count, go) => {
    box.insertAdjacentHTML("beforeend", `
      <button class="arrow" type="button" data-prev aria-label="Ảnh trước">${chevron("M21 4 5 22l16 18")}</button>
      <button class="arrow" type="button" data-next aria-label="Ảnh sau">${chevron("M5 4l16 18L5 40")}</button>
      <div class="dots"></div>`);
    let at = 0;
    const mark = (i) => { at = i; $$(".dots button", box).forEach((d, n) => d.setAttribute("aria-current", n === at)); };
    const show = (i) => { mark((i + count) % count); go(at); };
    for (let n = 0; n < count; n++) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Ảnh ${n + 1}`);
      b.addEventListener("click", () => show(n));
      $(".dots", box).append(b);
    }
    $("[data-prev]", box).addEventListener("click", () => show(at - 1));
    $("[data-next]", box).addEventListener("click", () => show(at + 1));
    mark(0);
    return mark;
  };
  const slides = $$(".slide");
  if (slides.length) {
    const go = (i) => slides.forEach((s, n) => s.classList.toggle("on", n === i));
    slider($(".hero"), slides.length, go);
    go(0);
  }
  const strip = $(".strip");
  if (strip) {
    const shots = $$(".ph", strip);
    const left = (el) => el.offsetLeft - (strip.clientWidth - el.clientWidth) / 2;
    const mark = slider(strip.parentElement, shots.length, (i) => strip.scrollTo({ left: left(shots[i]), behavior: "smooth" }));
    strip.addEventListener("scrollend", () => {
      const gap = shots.map((el) => Math.abs(left(el) - strip.scrollLeft));
      mark(gap.indexOf(Math.min(...gap)));
    });
  }

  /* ---------- Lead form: fields change with the service ---------- */
  const EXTRA = {
    anh: `<div class="field"><label for="f-ngay">Ngày chụp dự kiến</label><input id="f-ngay" type="date"></div>
          <div class="field"><label for="f-noi">Địa điểm</label><input id="f-noi" placeholder="Studio, ngoại cảnh, trường học"></div>`,
    ai: `<div class="field"><label for="f-khoa">Khóa quan tâm</label><select id="f-khoa"><option>AI cho người mới</option><option>AI cho công việc văn phòng</option><option>Lập trình cùng AI</option></select></div>
         <div class="field"><label for="f-hinhthuc">Hình thức học</label><select id="f-hinhthuc"><option>Trực tuyến</option><option>Trực tiếp</option></select></div>`,
    pm: `<div class="field"><label for="f-loai">Bạn cần làm gì</label><select id="f-loai"><option>Website, landing page</option><option>Phần mềm quản lý</option><option>Chatbot, tích hợp AI</option></select></div>
         <div class="field"><label for="f-han">Thời gian mong muốn</label><input id="f-han" placeholder="Ví dụ: trong 2 tháng"></div>`,
  };
  $$("[data-lead-form]").forEach((box) => {
    const chosen = box.dataset.leadForm || "anh";
    box.innerHTML = `
      <form class="form">
        <fieldset><legend>Bạn quan tâm dịch vụ nào?</legend>
          <div class="seg">
            ${[["anh", "Chụp ảnh"], ["ai", "Khóa học AI"], ["pm", "Phần mềm"]].map(([v, t]) =>
              `<label><input type="radio" name="dv" value="${v}"${v === chosen ? " checked" : ""}><span>${t}</span></label>`).join("")}
          </div>
        </fieldset>
        <div class="form-2">
          <div class="field"><label for="f-ten">Tên của bạn</label><input id="f-ten" autocomplete="name" required></div>
          <div class="field"><label for="f-sdt">Số điện thoại hoặc Zalo</label><input id="f-sdt" type="tel" autocomplete="tel" required></div>
        </div>
        <div class="form-2" data-extra></div>
        <div class="field"><label for="f-loi">Lời nhắn (không bắt buộc)</label><textarea id="f-loi"></textarea></div>
        <div><button class="btn" type="submit">Gửi yêu cầu</button></div>
      </form>
      <p class="sent" role="status" hidden>Đã nhận yêu cầu. Đây là wireframe nên chưa có dữ liệu nào được gửi đi.</p>`;
    const swap = () => { $("[data-extra]", box).innerHTML = EXTRA[$("input[name=dv]:checked", box).value]; };
    $$("input[name=dv]", box).forEach((r) => r.addEventListener("change", swap));
    swap();
    $("form", box).addEventListener("submit", (e) => { e.preventDefault(); e.target.hidden = true; $(".sent", box).hidden = false; });
  });

  /* ---------- Album filter and lightbox ---------- */
  $$("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$("[data-cat]").forEach((a) => { a.hidden = b.dataset.filter !== "all" && a.dataset.cat !== b.dataset.filter; });
  }));
  const light = $("dialog.light");
  if (light) {
    $$(".gallery button").forEach((b) => b.addEventListener("click", () => {
      $("[data-view]", light).replaceChildren($(".ph", b).cloneNode(true));
      light.showModal();
    }));
    $("[data-close]", light).addEventListener("click", () => light.close());
  }

  /* ---------- Chatbot ---------- */
  const ANSWERS = {
    "Chụp ảnh": "Bạn định chụp cưới, kỷ yếu hay dịp khác? Cho mình ngày và địa điểm dự kiến, mình sẽ gửi gói phù hợp cùng vài bộ ảnh đã chụp.",
    "Khóa học AI": "Hiện có ba khóa: cho người mới, cho công việc văn phòng và lập trình cùng AI. Bạn đang làm công việc gì để mình gợi ý khóa hợp nhất?",
    "Làm phần mềm": "Bạn cần website, phần mềm quản lý hay chatbot? Mô tả ngắn việc đang làm thủ công, mình sẽ gợi ý hướng làm.",
  };
  document.body.insertAdjacentHTML("beforeend", `
    <button class="chat-fab" type="button" aria-haspopup="dialog">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>
      <span>Hỏi nhanh</span>
    </button>
    <section class="chat" role="dialog" aria-label="Trợ lý tư vấn" hidden>
      <div class="chat-head">
        <div><strong>Trợ lý tư vấn</strong><small>Trả lời bằng AI, có thể chuyển sang Zalo</small></div>
        <button type="button" aria-label="Đóng khung chat">×</button>
      </div>
      <div class="chat-log" aria-live="polite"></div>
      <form class="chat-form"><input aria-label="Nhập câu hỏi" placeholder="Nhập câu hỏi" autocomplete="off"><button>Gửi</button></form>
      <p class="chat-foot">Bản xem trước: câu trả lời được viết sẵn.</p>
    </section>`);

  const fab = $(".chat-fab"), chat = $(".chat"), log = $(".chat-log");
  const add = (el) => { log.append(el); log.scrollTop = log.scrollHeight; return el; };
  const say = (text, me) => {
    const p = document.createElement("p");
    p.className = me ? "msg me" : "msg";
    p.textContent = text;
    return add(p);
  };
  const quick = (items) => {
    const box = document.createElement("div");
    box.className = "quick";
    items.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.addEventListener("click", () => { box.remove(); ask(t); });
      box.append(b);
    });
    add(box);
  };
  const leadCard = () => {
    const f = document.createElement("form");
    f.className = "lead";
    f.innerHTML = `<strong>Để lại liên hệ</strong>
      <input required aria-label="Tên của bạn" placeholder="Tên của bạn">
      <input required type="tel" aria-label="Số điện thoại hoặc Zalo" placeholder="Số điện thoại hoặc Zalo">
      <button>Gửi</button>`;
    f.addEventListener("submit", (e) => { e.preventDefault(); f.remove(); say("Cảm ơn bạn. Mình sẽ liên hệ lại qua số này."); });
    add(f);
  };
  const ask = (text) => {
    say(text, true);
    const wait = say("Đang trả lời…");
    setTimeout(() => {
      wait.remove();
      if (text === "Để lại số điện thoại") return leadCard();
      say(ANSWERS[text] || "Trên website thật, AI sẽ trả lời câu này dựa trên bảng giá, lịch học và câu hỏi thường gặp bạn nhập trong Strapi.");
      quick(["Để lại số điện thoại", ...Object.keys(ANSWERS).filter((k) => k !== text).slice(0, 2)]);
    }, 600);
  };
  const toggle = (open) => {
    chat.hidden = !open;
    fab.hidden = open;
    if (open && !log.childElementCount) {
      say("Chào bạn. Bạn đang cần chụp ảnh, học AI hay làm phần mềm?");
      quick(Object.keys(ANSWERS));
    }
    (open ? $(".chat-form input") : fab).focus();
  };
  fab.addEventListener("click", () => toggle(true));
  $(".chat-head button").addEventListener("click", () => toggle(false));
  chat.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
  $(".chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", e.target), text = input.value.trim();
    if (!text) return;
    input.value = "";
    ask(text);
  });
  $$("[data-open-chat]").forEach((b) => b.addEventListener("click", () => toggle(true)));
  if (location.hash === "#chat") toggle(true);
})();
