const router = require("express").Router();
const { Duty } = require("../models");
const { createEvent } = require("../utils/googleCalendar");

router.post("/", async (req, res) => {
  try {
    const duty = await Duty.create(req.body);

    // 👉 создаём событие в Google Calendar
    await createEvent(duty);

    res.json(duty);
  } catch (err) {
    console.error(err);
    res.status(500).send("Ошибка создания дежурства");
  }
});

module.exports = router;
