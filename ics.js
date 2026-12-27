/**
 * CampusPulse — Client-Side RFC 5545 .ics Calendar Invite Generator
 * ------------------------------------------------------------
 * Generates downloadable calendar (.ics) invites for BOTH Hackathons
 * and IIT/Campus Fests strictly in the browser via Blob + ObjectURL.
 */

(function () {
  "use strict";

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function toICSDateUTC(date) {
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      "T" +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      "Z"
    );
  }

  function escapeICSText(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  /**
   * Sanitizes single-line ICS header/URI values to prevent CRLF injection.
   */
  function sanitizeICSLineValue(value) {
    return String(value || "").replace(/[\r\n]+/g, " ").trim();
  }

  /**
   * Folds at 74 UTF-8 octets (RFC 5545 allows 75), never splitting a
   * character or an escape pair.
   */
  function foldLine(line) {
    const encoder = new TextEncoder();
    const tokens = line.match(/\\[\s\S]|[\s\S]/gu) || [];
    let out = "";
    let size = 0;
    tokens.forEach(function (token) {
      const bytes = encoder.encode(token).length;
      if (size + bytes > 74) {
        out += "\r\n ";
        size = 1;
      }
      out += token;
      size += bytes;
    });
    return out;
  }

  function slugify(str) {
    return String(str || "event")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
  }

  let lastIcsExportAt = 0;
  let isExportingIcs = false;

  // When set, builders hand over their VEVENT instead of downloading it.
  let eventSink = null;

  function triggerDownload(rawLines, filename) {
    if (eventSink) {
      eventSink.push.apply(
        eventSink,
        rawLines.slice(rawLines.indexOf("BEGIN:VEVENT"), rawLines.lastIndexOf("END:VEVENT") + 1)
      );
      return true;
    }
    const now = Date.now();
    if (isExportingIcs || now - lastIcsExportAt < 2500) {
      return false;
    }
    isExportingIcs = true;
    lastIcsExportAt = now;

    const icsContent = rawLines.filter(Boolean).map(foldLine).join("\r\n") + "\r\n";
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(function () {
      URL.revokeObjectURL(objectUrl);
      isExportingIcs = false;
    }, 1000);
    return true;
  }

  /**
   * Builds and downloads an .ics invite for a hackathon.
   */
  function downloadHackathonICS(hack, kind) {
    if (!hack) return false;

    const nowStamp = toICSDateUTC(new Date());
    const modeKind = kind === "deadline" ? "deadline" : "event";

    let startDate;
    let endDate;
    let summary;
    let alarmDesc;
    let filenameSuffix;

    if (modeKind === "deadline") {
      const deadline = new Date(hack.registrationDeadline);
      if (Number.isNaN(deadline.getTime())) return false;
      endDate = deadline;
      startDate = new Date(deadline.getTime() - 60 * 60 * 1000);
      summary = "[Deadline] " + hack.title + " Registration";
      alarmDesc = "Registration closes soon for " + hack.title + " (" + hack.prizePool + " prize pool).";
      filenameSuffix = "deadline";
    } else {
      startDate = new Date(hack.eventStart || hack.registrationDeadline);
      endDate = new Date(hack.eventEnd || startDate.getTime() + 24 * 60 * 60 * 1000);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return false;
      summary = hack.title;
      alarmDesc = hack.title + " starts soon! Mode: " + hack.mode + ".";
      filenameSuffix = "event";
    }

    const descriptionLines = [
      hack.summary || "",
      "",
      "Organizer: " + (hack.organizer || "TBA"),
      "Mode: " + (hack.mode || "TBA"),
      "Team Size: " + (hack.teamSize || "TBA"),
      "Prize Pool: " + (hack.prizePool || "TBA"),
      "Tracks: " + (hack.tracks || []).join(", "),
      "Portal: " + (hack.officialUrl || ""),
      "",
      "Exported from CampusPulse."
    ].join("\n");

    const rawLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CampusPulse//ANAY Static Hub//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + sanitizeICSLineValue(hack.id) + "-" + filenameSuffix + "@campuspulse.local",
      "DTSTAMP:" + nowStamp,
      "DTSTART:" + toICSDateUTC(startDate),
      "DTEND:" + toICSDateUTC(endDate),
      "SUMMARY:" + escapeICSText(summary),
      "DESCRIPTION:" + escapeICSText(descriptionLines),
      "LOCATION:" + escapeICSText(hack.location || hack.mode || "Online"),
      hack.officialUrl ? "URL:" + sanitizeICSLineValue(hack.officialUrl) : null,
      "STATUS:CONFIRMED",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + escapeICSText(alarmDesc),
      "TRIGGER:-PT24H",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    return triggerDownload(rawLines, slugify(hack.title) + "-" + filenameSuffix + ".ics");
  }

  /**
   * Builds and downloads an .ics invite for a fest deadline or fest dates.
   */
  function downloadFestICS(fest, kind) {
    if (!fest) return false;

    const nowStamp = toICSDateUTC(new Date());
    const modeKind = kind === "event" ? "event" : "deadline";

    let startDate;
    let endDate;
    let summary;
    let alarmDesc;
    let filenameSuffix;

    if (modeKind === "deadline") {
      const deadlineStr = (fest.deadline || "") + "T23:59:00+05:30";
      const deadline = new Date(deadlineStr);
      if (Number.isNaN(deadline.getTime())) return false;
      endDate = deadline;
      startDate = new Date(deadline.getTime() - 60 * 60 * 1000);
      summary = "[Deadline] " + fest.name + " (" + fest.institute + ")";
      alarmDesc = "Registration closes in 24h for " + fest.name + " — " + fest.feeLabel;
      filenameSuffix = "deadline";
    } else {
      const start = new Date((fest.eventStart || fest.deadline) + "T09:00:00+05:30");
      const end = new Date((fest.eventEnd || fest.eventStart || fest.deadline) + "T21:00:00+05:30");
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;
      startDate = start;
      endDate = end;
      summary = fest.name + " — " + fest.institute;
      alarmDesc = fest.name + " starts tomorrow at " + fest.institute + "!";
      filenameSuffix = "fest";
    }

    const eligText = fest.eligibility === "1st-year" ? "1st Year / Sem 1-2 Friendly" : "Open to All Semesters";
    const descriptionLines = [
      fest.summary || "",
      "",
      "Institute: " + fest.institute + " (" + fest.city + ")",
      "Category: " + fest.type + " · " + fest.season,
      "Eligibility: " + eligText,
      "Entry Fee: " + fest.feeLabel,
      "Flagship Events: " + (fest.flagshipEvents || []).join(", "),
      "Register: " + (fest.registerUrl || ""),
      "Stay Search: " + (fest.stayUrl || ""),
      "",
      "Exported from CampusPulse."
    ].join("\n");

    const rawLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CampusPulse//ANAY Static Hub//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + sanitizeICSLineValue(fest.id) + "-" + filenameSuffix + "@campuspulse.local",
      "DTSTAMP:" + nowStamp,
      "DTSTART:" + toICSDateUTC(startDate),
      "DTEND:" + toICSDateUTC(endDate),
      "SUMMARY:" + escapeICSText(summary),
      "DESCRIPTION:" + escapeICSText(descriptionLines),
      "LOCATION:" + escapeICSText(fest.institute + ", " + fest.city),
      fest.registerUrl ? "URL:" + sanitizeICSLineValue(fest.registerUrl) : null,
      "STATUS:CONFIRMED",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + escapeICSText(alarmDesc),
      "TRIGGER:-PT24H",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    return triggerDownload(rawLines, slugify(fest.name) + "-" + filenameSuffix + ".ics");
  }

  /**
   * Generic RFC 5545 .ics export for Corporate, Private, Government, and Fellowship items.
   */
  function downloadEventICS(item, sectionLabel) {
    if (!item || !item.deadline) return false;
    const nowStamp = toICSDateUTC(new Date());
    const deadline = new Date(item.deadline + "T23:59:00+05:30");
    if (Number.isNaN(deadline.getTime())) return false;

    const startDate = new Date(deadline.getTime() - 60 * 60 * 1000);
    const title = item.title || item.name || "CampusPulse Event";
    const org = item.organizer || item.college || item.ministry || "";
    const url = item.registerUrl || item.portalUrl || "";
    const loc = item.city || item.venueMode || item.format || "Online";

    const descriptionLines = [
      item.summary || "",
      "",
      org ? "Organizer: " + org : "",
      item.feeLabel ? "Fee: " + item.feeLabel : "",
      url ? "Portal: " + url : "",
      "",
      "Exported from CampusPulse."
    ].filter(Boolean).join("\n");

    const rawLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CampusPulse//ANAY Static Hub//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + sanitizeICSLineValue(item.id) + "-deadline@campuspulse.local",
      "DTSTAMP:" + nowStamp,
      "DTSTART:" + toICSDateUTC(startDate),
      "DTEND:" + toICSDateUTC(deadline),
      "SUMMARY:" + escapeICSText("[" + (sectionLabel || "Deadline") + "] " + title),
      "DESCRIPTION:" + escapeICSText(descriptionLines),
      "LOCATION:" + escapeICSText(loc),
      url ? "URL:" + sanitizeICSLineValue(url) : null,
      "STATUS:CONFIRMED",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + escapeICSText("Deadline tomorrow for " + title),
      "TRIGGER:-PT24H",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    return triggerDownload(rawLines, slugify(title) + "-deadline.ics");
  }

  /**
   * One .ics file for every saved pass entry: [{ section, item }].
   * Past deadlines and finished events are left out.
   */
  function downloadPassICS(entries) {
    const events = [];
    const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    function upcoming(value) {
      return Boolean(value) && String(value).slice(0, 10) >= today;
    }
    eventSink = events;
    try {
      (entries || []).forEach(function (entry) {
        const item = entry.item;
        if (entry.section === "fests") {
          if (upcoming(item.deadline)) downloadFestICS(item, "deadline");
          if (upcoming(item.eventEnd || item.eventStart)) downloadFestICS(item, "event");
        } else if (entry.section === "hackathons") {
          if (upcoming(item.registrationDeadline)) downloadHackathonICS(item, "deadline");
          if (upcoming(item.eventEnd)) downloadHackathonICS(item, "event");
        } else if (upcoming(item.deadline)) {
          downloadEventICS(item, entry.section);
        }
      });
    } finally {
      eventSink = null;
    }
    if (!events.length) return false;
    return triggerDownload(
      ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CampusPulse//ANAY Static Hub//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"]
        .concat(events, ["END:VCALENDAR"]),
      "campuspulse-my-pass.ics"
    );
  }

  window.CampusICS = {
    downloadPassICS: downloadPassICS,
    downloadHackathonICS: downloadHackathonICS,
    downloadFestICS: downloadFestICS,
    downloadEventICS: downloadEventICS
  };
})();
