/**
 * Store events schedule and date helpers.
 * Event dates are calculated relative to the upcoming Friday so the calendar stays current.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  function getNextWeekday(targetDay) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysUntil = (targetDay - today.getDay() + 7) % 7;
    return addDays(today, daysUntil);
  }

  function formatEventDate(date) {
    return date.toLocaleDateString("en-PH", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  const nextFriday = getNextWeekday(5);
  const nextSaturday = addDays(nextFriday, 1);

  HM.events = [
    { game: "mtg", title: "Friday Night Magic", date: nextFriday, time: "6:00 PM", type: "Casual play" },
    { game: "riftbound", title: "Riftbound Beginner Tutorials", date: nextSaturday, time: "2:00 PM", type: "New player guide" },
    { game: "mtg", title: "MTG Pre-release", date: addDays(nextSaturday, 7), time: "11:00 AM", type: "Pre-release" },
    { game: "pokemon", title: "Pokémon New Player Guide", date: addDays(nextSaturday, 8), time: "1:00 PM", type: "New player guide" },
    { game: "lorcana", title: "Lorcana Draft Night", date: addDays(nextSaturday, 13), time: "6:00 PM", type: "Draft" },
    { game: "riftbound", title: "Riftbound Open Play", date: addDays(nextSaturday, 14), time: "2:00 PM", type: "Casual play" },
    { game: "pokemon", title: "Pokémon Holiday League", date: addDays(nextSaturday, 20), time: "12:00 PM", type: "Community event" },
    { game: "mtg", title: "High Market Christmas Party", date: addDays(nextSaturday, 21), time: "5:00 PM", type: "Christmas party" },
  ];

  HM.formatEventDate = formatEventDate;
})();
