const express = require("express");
const router = express.Router();

const TaskController = require("../controllers/TaskController");

router.post("/addTask", (req, res) => TaskController.create(req, res));
router.put("/editTask/:id", (req, res) => TaskController.update(req, res));
router.get("/userTask/:id", (req, res) => TaskController.getByUser(req, res));

router.get("/", (req, res) => TaskController.getAll(req, res));
router.post("/", (req, res) => TaskController.create(req, res));
router.get("/:id", (req, res) => TaskController.read(req, res));
router.put("/:id", (req, res) => TaskController.update(req, res));
router.delete("/:id", (req, res) => TaskController.delete(req, res));

module.exports = router;
