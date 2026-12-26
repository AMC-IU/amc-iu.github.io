// Works out whether applications are upcoming, open or closed.
// Used twice: when the site is built, and again in each visitor's browser,
// so the page switches over on the right day without anyone touching it.
// Dates are compared in Bloomington time. The closing date is included.

export function todayInBloomington(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Indiana/Indianapolis",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

export function longDate(iso, withYear = false) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC", month: "long", day: "numeric", ...(withYear && { year: "numeric" }),
  });
}

export function applicationStatus(app, today) {
  const opens = longDate(app.opens), closes = longDate(app.closes);
  const note = (text) => [text, app.cohortNote].filter(Boolean).join(" ");
  const span = Date.parse(app.closes) - Date.parse(app.opens);
  const progress = Math.min(1, Math.max(0, (Date.parse(today) - Date.parse(app.opens)) / span));
  if (today < app.opens) return {
    state: "upcoming", progress: 0,
    headline: `Club applications open ${opens}`,
    note: note(`The form closes ${closes}.`),
    button: "See application dates", href: "#apply",
    applyNote: `The application form opens here on ${opens}.`,
    applyButton: "", applyHref: "",
  };
  if (today <= app.closes) return {
    state: "open", progress,
    headline: "Club applications are open",
    note: note(`Submit yours by ${closes}.`),
    button: "Start your application", href: app.formUrl,
    applyNote: "", applyButton: "Start your application", applyHref: app.formUrl,
  };
  return {
    state: "closed", progress: 1,
    headline: `Club applications closed ${closes}`,
    note: note("Email us with any questions."),
    button: "Contact the club", href: "#contact",
    applyNote: `Applications closed ${closes}. Email us with any questions.`,
    applyButton: "", applyHref: "",
  };
}
