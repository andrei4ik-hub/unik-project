const { getFormResponses } = require("../utils/googleSheets");
const Tree = require("../models/tree");
const Duty = require("../models/duty");

/**
 * POST /api/duty/sync-from-sheet
 * Fetches form responses from Google Sheets and creates Tree records for new submissions.
 */
exports.syncFromGoogleSheet = async (req, res) => {
  try {
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;
    if (!spreadsheetId) {
      return res.status(500).json({ error: "Spreadsheet ID not configured" });
    }

    const rows = await getFormResponses(spreadsheetId);
    if (!rows.length) {
      return res.json({ message: "No data found in sheet" });
    }

    let imported = 0;
    let skipped = 0;

    for (const row of rows) {
      // Map columns (adjust header names to match your Google Form)
      const submittedAt = new Date(row["Timestamp"]);
      const dutyId = row["Duty ID"];
      const species = row["Species"];
      const reason = row["Reason"];
      const usability = row["Usability"];
      const timeFound = row["Time found"]; // string, e.g., "2025-03-21T10:00:00"
      const gps = row["GPS"]; // "lat,lng"

      if (!dutyId || !species || !reason || !usability || !timeFound) {
        skipped++;
        continue;
      }

      // Check if the duty exists
      const duty = await Duty.findById(dutyId);
      if (!duty) {
        skipped++;
        continue;
      }

      // Avoid duplicates – a Tree with same duty and submittedAt already exists
      const existing = await Tree.findOne({ dutyId, submittedAt });
      if (existing) {
        skipped++;
        continue;
      }

      // Parse GPS coordinates if present
      let coordinates = null;
      if (gps) {
        const [lat, lng] = gps.split(",").map(Number);
        if (!isNaN(lat) && !isNaN(lng)) {
          coordinates = { type: "Point", coordinates: [lng, lat] };
        }
      }

      await Tree.create({
        dutyId,
        species,
        reason,
        usability,
        timeFound: new Date(timeFound),
        location: coordinates,
        submittedAt,
      });
      imported++;
    }

    res.json({ imported, skipped });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to sync from Google Sheet" });
  }
};
