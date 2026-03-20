const { google } = require("googleapis");

// Authenticate with a service account (has read-only access to the spreadsheet)
const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});

const sheets = google.sheets({ version: "v4", auth });

/**
 * Fetches all rows from the Google Form responses sheet.
 * @param {string} spreadsheetId - ID of the Google Spreadsheet
 * @param {string} range - A1 notation of the range to read (default: 'Form Responses 1!A:Z')
 * @returns {Promise<Array>} Array of objects, each representing a form submission.
 */
async function getFormResponses(spreadsheetId, range = "Form Responses 1!A:Z") {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    const rows = response.data.values;
    if (!rows || rows.length === 0) return [];

    const headers = rows[0];
    const data = rows.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx] || "";
      });
      return obj;
    });
    return data;
  } catch (error) {
    console.error("Error fetching Google Sheet data:", error);
    throw error;
  }
}

module.exports = { getFormResponses };
