/**
 * Events page: filtered event list and interactive monthly calendar widget.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});
  HM.pages = HM.pages || {};

  const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

  function renderCalendar() {
    const month = HM.state.calendarMonth;
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const firstDay = new Date(year, monthIndex, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first offset
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const today = new Date();

    document.querySelector("#calendarMonth").textContent = month.toLocaleDateString("en-PH", {
      month: "long",
      year: "numeric",
    });

    const cells = WEEKDAY_LABELS.map((label) => `<span class="weekday">${label}</span>`);

    for (let blank = 0; blank < startOffset; blank++) {
      cells.push('<span class="calendar-day empty"></span>');
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const hasEvent = HM.events.some(
        (event) =>
          event.date.getFullYear() === year &&
          event.date.getMonth() === monthIndex &&
          event.date.getDate() === day
      );

      const isToday =
        today.getFullYear() === year &&
        today.getMonth() === monthIndex &&
        today.getDate() === day;

      const classes = ["calendar-day", hasEvent ? "has-event" : "", isToday ? "today" : ""]
        .filter(Boolean)
        .join(" ");

      cells.push(`<span class="${classes}">${day}</span>`);
    }

    document.querySelector("#calendarGrid").innerHTML = cells.join("");
  }

  function render() {
    const { escapeHtml } = HM.utils;
    const { eventGame } = HM.state;

    const visible = HM.events
      .filter((event) => eventGame === "all" || event.game === eventGame)
      .sort((a, b) => a.date - b.date);

    document.querySelector("#eventList").innerHTML = visible
      .map(
        (event) => `
          <article class="event-row">
            <span class="event-date">${HM.formatEventDate(event.date)}</span>
            <div>
              <span class="event-game">${HM.GAMES[event.game].short} · ${escapeHtml(event.type)}</span>
              <h3>${escapeHtml(event.title)}</h3>
            </div>
            <span class="event-time">${escapeHtml(event.time)}</span>
          </article>
        `
      )
      .join("");

    HM.productCard.updateFilterNav("eventsGameNav", eventGame, "game");
    renderCalendar();
  }

  function shiftCalendarMonth(monthDelta) {
    const current = HM.state.calendarMonth;
    HM.state.calendarMonth = new Date(current.getFullYear(), current.getMonth() + monthDelta, 1);
    renderCalendar();
  }

  function bindEvents() {
    document.querySelector("#eventsGameNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-game]");
      if (!button) return;

      HM.state.eventGame = button.dataset.game;
      render();
    });

    document.querySelector("#calendarPrev").addEventListener("click", () => shiftCalendarMonth(-1));
    document.querySelector("#calendarNext").addEventListener("click", () => shiftCalendarMonth(1));
  }

  HM.pages.events = {
    render,
    renderCalendar,
    bindEvents,
  };
})();
