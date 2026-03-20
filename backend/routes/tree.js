const router = require("express").Router();
const { Tree } = require("../models");

router.post("/", async (req, res) => {
  const tree = await Tree.create(req.body);
  res.json(tree);
});

router.get("/", async (req, res) => {
  const trees = await Tree.findAll();
  res.json(trees);
});

module.exports = router;
