const router = require("express").Router();
const { Tree } = require("../models");
const { Op } = require("sequelize");

router.get("/", async (req, res) => {
  const { start, end } = req.query;

  const trees = await Tree.findAll({
    where: {
      date_time: {
        [Op.between]: [new Date(start), new Date(end)],
      },
    },
  });

  const result = {};

  trees.forEach((t) => {
    const date = t.date_time.toISOString().split("T")[0];

    if (!result[date]) {
      result[date] = {
        "08-12": { total: 0, wood: 0, business: 0 },
        "12-16": { total: 0, wood: 0, business: 0 },
        "16-20": { total: 0, wood: 0, business: 0 },
      };
    }

    const hour = new Date(t.date_time).getHours();
    let slot;

    if (hour < 12) slot = "08-12";
    else if (hour < 16) slot = "12-16";
    else slot = "16-20";

    result[date][slot].total++;

    if (t.suitability === "дровяная") result[date][slot].wood++;
    if (t.suitability === "деловая") result[date][slot].business++;
  });

  res.json(result);
});

module.exports = router;
