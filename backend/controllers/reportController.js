const Duty = require("../models/duty");
const Tree = require("../models/tree");
const { createReportDocument } = require("../utils/googleDocs");

/**
 * POST /api/report/generate-google-doc
 * Expects { startDate, endDate } in body (YYYY-MM-DD).
 */
exports.generateGoogleDocReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.body;
    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start and end dates required" });
    }

    // Find duties within the date range
    const duties = await Duty.find({
      date: { $gte: new Date(startDate), $lte: new Date(endDate) },
    }).populate("userId");

    const dutyIds = duties.map((d) => d._id);
    const trees = await Tree.find({ dutyId: { $in: dutyIds } });

    const reportData = aggregateReportData(duties, trees);
    const docLink = await createReportDocument(
      `Отчёт по дежурствам с ${startDate} по ${endDate}`,
      reportData,
    );

    res.json({ docLink });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate Google Doc report" });
  }
};

/**
 * Aggregates tree data by day and time slot (08-12, 12-16, 16-20).
 * @param {Array} duties - list of duty objects (Mongoose documents)
 * @param {Array} trees - list of tree objects
 * @returns {Array} report data suitable for createReportDocument
 */
function aggregateReportData(duties, trees) {
  // Map dutyId -> array of trees
  const treesByDuty = {};
  trees.forEach((tree) => {
    if (!treesByDuty[tree.dutyId]) treesByDuty[tree.dutyId] = [];
    treesByDuty[tree.dutyId].push(tree);
  });

  const daysMap = {};

  duties.forEach((duty) => {
    const dateStr = duty.date.toISOString().split("T")[0];
    if (!daysMap[dateStr]) {
      daysMap[dateStr] = {
        date: dateStr,
        slots: [
          { period: "08:00-12:00", total: 0, firewood: 0, commercial: 0 },
          { period: "12:00-16:00", total: 0, firewood: 0, commercial: 0 },
          { period: "16:00-20:00", total: 0, firewood: 0, commercial: 0 },
        ],
      };
    }

    const day = daysMap[dateStr];
    const treesForDuty = treesByDuty[duty._id] || [];

    // Determine slot based on duty start hour
    const startHour = new Date(duty.startTime).getHours();
    let slotIndex = -1;
    if (startHour >= 8 && startHour < 12) slotIndex = 0;
    else if (startHour >= 12 && startHour < 16) slotIndex = 1;
    else if (startHour >= 16 && startHour < 20) slotIndex = 2;

    if (slotIndex !== -1) {
      const slot = day.slots[slotIndex];
      slot.total += treesForDuty.length;
      treesForDuty.forEach((tree) => {
        if (tree.usability === "дровяная") slot.firewood++;
        if (tree.usability === "деловая") slot.commercial++;
      });
    }
  });

  // Sort by date ascending
  return Object.values(daysMap).sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );
}
