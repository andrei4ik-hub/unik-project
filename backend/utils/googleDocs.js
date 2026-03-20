const { google } = require("googleapis");

// Authenticate with the same service account (now with drive and docs scopes)
const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  },
  scopes: [
    "https://www.googleapis.com/auth/documents",
    "https://www.googleapis.com/auth/drive.file",
  ],
});

const docs = google.docs({ version: "v1", auth });
const drive = google.drive({ version: "v3", auth });

/**
 * Creates a Google Doc with a formatted report table and returns a public link.
 * @param {string} title - Document title
 * @param {Array} reportData - Array of daily report objects (see example in controller)
 * @returns {Promise<string>} Public link to the created document
 */
async function createReportDocument(title, reportData) {
  // Create a new empty document
  const createResponse = await docs.documents.create({
    requestBody: { title },
  });
  const documentId = createResponse.data.documentId;

  // Build a plain‑text table (you can enhance to a real table using batchUpdate)
  const textTable = buildTextTable(reportData);

  // Insert the text at the beginning of the document
  await docs.documents.batchUpdate({
    documentId,
    requestBody: {
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: textTable,
          },
        },
      ],
    },
  });

  // Make the document publicly viewable by anyone with the link
  await drive.permissions.create({
    fileId: documentId,
    requestBody: {
      role: "reader",
      type: "anyone",
    },
  });

  // Return the shareable link
  return `https://docs.google.com/document/d/${documentId}/edit`;
}

/**
 * Helper to generate a tab‑separated text table that mimics the required format.
 * @param {Array} data - Daily report array (see aggregateReportData in controller)
 * @returns {string}
 */
function buildTextTable(data) {
  let table = "Date\t08:00-12:00\t\t\t12:00-16:00\t\t\t16:00-20:00\t\t\n";
  table +=
    "\tколичество\tдровяная\tделовая\tколичество\tдровяная\tделовая\tколичество\tдровяная\tделовая\n";
  for (const day of data) {
    table += `${day.date}\t`;
    for (let i = 0; i < 3; i++) {
      const slot = day.slots[i];
      table += `${slot.total}\t${slot.firewood}\t${slot.commercial}\t`;
    }
    table += "\n";
  }
  return table;
}

module.exports = { createReportDocument };
