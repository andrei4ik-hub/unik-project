const { google } = require("googleapis");

const oAuth2Client = new google.auth.OAuth2(
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "http://localhost:3000/auth/google/callback",
);

oAuth2Client.setCredentials({
  refresh_token: "USER_REFRESH_TOKEN",
});

const calendar = google.calendar({ version: "v3", auth: oAuth2Client });

async function createEvent(duty) {
  const event = {
    summary: "Дежурство",
    description: `Зона: ${duty.ZoneId}`,
    start: {
      dateTime: `${duty.date}T${duty.start_time}:00`,
      timeZone: "Europe/Moscow",
    },
    end: {
      dateTime: `${duty.date}T${duty.end_time}:00`,
      timeZone: "Europe/Moscow",
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: "popup", minutes: 1440 }, // за 1 день
        { method: "popup", minutes: 60 }, // за 1 час
      ],
    },
  };

  return await calendar.events.insert({
    calendarId: "primary",
    resource: event,
  });
}

module.exports = { createEvent };
