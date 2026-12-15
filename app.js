$(document).ready(function () {
  const fallbackRecords = [
    {
      id: 101,
      title: "JavaScript: Повне керівництво",
      author: "Девід Фленаган",
      category: "Frontend",
      year: 2023,
      rating: 4.9,
      status: "available",
      description:
        "Фундаментальний посібник із сучасної мови JavaScript, роботи з DOM, асинхронними запитами та об'єктно-орієнтованим підходом.",
    },
    {
      id: 102,
      title: "jQuery у дії",
      author: "Бібер Кац, Єгуда Кац",
      category: "Frontend",
      year: 2021,
      rating: 4.6,
      status: "available",
      description:
        "Практичний розбір селекторів jQuery, маніпуляцій із DOM-деревом, делегування подій та AJAX-запитів.",
    },
    {
      id: 103,
      title: "Чистий код",
      author: "Роберт Мартін",
      category: "Architecture",
      year: 2020,
      rating: 4.8,
      status: "borrowed",
      description:
        "Принципи написання читабельного, підтримуваного та структурованого коду на прикладах реальних проєктів.",
    },
    {
      id: 104,
      title: "Вивчаємо Python",
      author: "Марк Лутц",
      category: "Backend",
      year: 2022,
      rating: 4.7,
      status: "available",
      description:
        "Детальний розбір типів даних, функцій, ООП та стандартних бібліотек Python для серверної розробки.",
    },
    {
      id: 105,
      title: "Дизайн звичних речей",
      author: "Дональд Норман",
      category: "UI/UX",
      year: 2021,
      rating: 4.9,
      status: "available",
      description:
        "Класична праця з психології користувацького досвіду, інтуїтивних інтерфейсів та ергономіки цифрових продуктів.",
    },
    {
      id: 106,
      title: "Алгоритми: побудова та аналіз",
      author: "Томас Кормен",
      category: "Algorithms",
      year: 2022,
      rating: 4.8,
      status: "borrowed",
      description:
        "Академічний курс зі структур даних, сортування, графових алгоритмів та оцінки обчислювальної складності.",
    },
  ];

  let allRecords = [];
  let activeCategory = "all";
  let searchQuery = "";
  let statusFilter = "all";
  let sortOrder = "default";

  const $recordsGrid = $("#recordsGrid");
  const $categoryFilters = $("#categoryFilters");
  const $searchInput = $("#searchInput");
  const $clearSearchBtn = $("#clearSearchBtn");
  const $statusFilter = $("#statusFilter");
  const $sortSelect = $("#sortSelect");
  const $resetFiltersBtn = $("#resetFiltersBtn");
  const $availableCountTag = $("#availableCountTag");
  const $resultsCountTag = $("#resultsCountTag");
  const $feedbackBanner = $("#feedbackBanner");
  const $statusDot = $("#statusDot");
  const $statusText = $("#statusText");
  const $detailsModal = $("#detailsModal");
  const $modalBody = $("#modalBody");

  function setStatus(state, text) {
    $statusDot
      .removeClass("is-ready is-loading is-error")
      .addClass(`is-${state}`);
    $statusText.text(text);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCategoryButtons(records) {
    const categories = [...new Set(records.map((item) => item.category))];
    $categoryFilters.find('[data-category!="all"]').remove();

    categories.forEach(function (category) {
      const $btn = $("<button>", {
        type: "button",
        class: "filter-btn",
        "data-category": category,
        text: category,
      });
      $categoryFilters.append($btn);
    });
  }

  function updateCounters(filteredList) {
    const availableTotal = allRecords.filter(
      (item) => item.status === "available",
    ).length;
    $availableCountTag.text(`В наявності: ${availableTotal}`);
    $resultsCountTag.text(
      `Показано: ${filteredList.length} із ${allRecords.length}`,
    );
  }

  function getFilteredRecords() {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = allRecords.filter(function (item) {
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const matchesSearch =
        normalizedQuery === "" ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.author.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesStatus && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortOrder === "rating-desc") {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortOrder === "year-desc") {
      sorted.sort((a, b) => b.year - a.year);
    } else if (sortOrder === "title-asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title, "uk"));
    }

    return sorted;
  }

  function renderRecords() {
    const list = getFilteredRecords();
    updateCounters(list);
    $recordsGrid.empty();

    if (list.length === 0) {
      $recordsGrid.html(
        '<div class="empty-state">За заданими параметрами пошуку чи фільтрації записів не знайдено.</div>',
      );
      return;
    }

    list.forEach(function (item) {
      const isAvailable = item.status === "available";
      const statusLabel = isAvailable ? "В наявності" : "Видано";
      const toggleBtnText = isAvailable ? "Видати" : "Повернути";

      const cardHtml = `
        <article class="record-card" data-id="${item.id}">
          <div class="record-top">
            <span class="category-chip">${escapeHtml(item.category)}</span>
            <span class="status-badge ${item.status}">${statusLabel}</span>
          </div>
          <h3 class="record-title">${escapeHtml(item.title)}</h3>
          <p class="record-author">${escapeHtml(item.author)}</p>
          <p class="record-desc">${escapeHtml(item.description)}</p>
          <div class="record-meta">
            <span>Рік: <strong>${item.year}</strong></span>
            <span>Рейтинг: <strong>★ ${Number(item.rating).toFixed(1)}</strong></span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-secondary js-details-btn" data-id="${item.id}">
              Детальніше
            </button>
            <button type="button" class="btn-primary js-toggle-status-btn" data-id="${item.id}">
              ${toggleBtnText}
            </button>
          </div>
        </article>
      `;

      const $card = $(cardHtml).hide().fadeIn(180);
      $recordsGrid.append($card);
    });
  }

  function openDetailsModal(recordId) {
    const record = allRecords.find((item) => item.id === recordId);
    if (!record) return;

    const statusText =
      record.status === "available" ? "В наявності" : "Видано читачу";

    $modalBody.html(`
      <span class="lab-badge">${escapeHtml(record.category)}</span>
      <h3 id="modalTitle" style="margin: 6px 0 6px; font-size: 20px; color: #111827;">
        ${escapeHtml(record.title)}
      </h3>
      <p style="margin: 0 0 12px; font-size: 13.5px; font-weight: 600; color: #6b7280;">
        Автор: ${escapeHtml(record.author)}
      </p>
      <p style="margin: 0; font-size: 14px; color: #374151;">
        ${escapeHtml(record.description)}
      </p>
      <div class="modal-meta-grid">
        <div><strong>ID запису:</strong> #${record.id}</div>
        <div><strong>Рік видання:</strong> ${record.year}</div>
        <div><strong>Рейтинг:</strong> ★ ${Number(record.rating).toFixed(1)}</div>
        <div><strong>Статус:</strong> ${statusText}</div>
      </div>
    `);

    $detailsModal.removeAttr("hidden").hide().fadeIn(150);
  }

  function closeDetailsModal() {
    $detailsModal.fadeOut(120, function () {
      $(this).attr("hidden", true);
      $modalBody.empty();
    });
  }

  $searchInput.on("input", function () {
    searchQuery = $(this).val();
    if (searchQuery.length > 0) {
      $clearSearchBtn.removeAttr("hidden");
    } else {
      $clearSearchBtn.attr("hidden", true);
    }
    renderRecords();
  });

  $clearSearchBtn.on("click", function () {
    searchQuery = "";
    $searchInput.val("").trigger("focus");
    $(this).attr("hidden", true);
    renderRecords();
  });

  $categoryFilters.on("click", ".filter-btn", function () {
    activeCategory = $(this).data("category");
    $categoryFilters.find(".filter-btn").removeClass("active");
    $(this).addClass("active");
    renderRecords();
  });

  $statusFilter.on("change", function () {
    statusFilter = $(this).val();
    renderRecords();
  });

  $sortSelect.on("change", function () {
    sortOrder = $(this).val();
    renderRecords();
  });

  $resetFiltersBtn.on("click", function () {
    activeCategory = "all";
    searchQuery = "";
    statusFilter = "all";
    sortOrder = "default";

    $searchInput.val("");
    $clearSearchBtn.attr("hidden", true);
    $statusFilter.val("all");
    $sortSelect.val("default");
    $categoryFilters.find(".filter-btn").removeClass("active");
    $categoryFilters.find('[data-category="all"]').addClass("active");

    $feedbackBanner.html(
      "Параметри пошуку та фільтрації скинуто до початкових значень.",
    );
    renderRecords();
  });

  $recordsGrid.on("click", ".js-toggle-status-btn", function () {
    const id = Number($(this).data("id"));
    const record = allRecords.find((item) => item.id === id);
    if (!record) return;

    record.status = record.status === "available" ? "borrowed" : "available";
    const actionText =
      record.status === "borrowed" ? "видано читачу" : "повернуто до каталогу";

    $feedbackBanner.html(
      `Статус видання <strong>«${escapeHtml(record.title)}»</strong> оновлено: ${actionText}.`,
    );
    renderRecords();
  });

  $recordsGrid.on("click", ".js-details-btn", function () {
    const id = Number($(this).data("id"));
    openDetailsModal(id);
  });

  $("#closeModalBtn").on("click", closeDetailsModal);

  $detailsModal.on("click", function (event) {
    if (event.target === this) {
      closeDetailsModal();
    }
  });

  $(document).on("keydown", function (event) {
    if (event.key === "Escape" && !$detailsModal.is("[hidden]")) {
      closeDetailsModal();
    }
  });

  function loadJsonData() {
    setStatus("loading", "Завантаження data.json...");

    $.getJSON("data.json")
      .done(function (data) {
        allRecords = Array.isArray(data) ? data : [];
        console.log("Завантажено записів із data.json:", allRecords);
        setStatus("ready", "JSON завантажено");
        $feedbackBanner.html(
          `Успішно завантажено <strong>${allRecords.length}</strong> записів із локального файлу <strong>data.json</strong>.`,
        );
        renderCategoryButtons(allRecords);
        renderRecords();
      })
      .fail(function (_jqXHR, textStatus) {
        console.warn(
          "Використано резервні дані через помилку завантаження JSON:",
          textStatus,
        );
        allRecords = fallbackRecords;
        setStatus("ready", "Резервні дані активні");
        $feedbackBanner.html(
          "Завантажено резервний масив записів (для читання <strong>data.json</strong> по HTTP запустіть проєкт через Live Server).",
        );
        renderCategoryButtons(allRecords);
        renderRecords();
      });
  }

  loadJsonData();
});
