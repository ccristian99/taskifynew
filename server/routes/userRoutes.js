const express = require("express");
const router = express.Router();

const UserController = require("../controllers/UserController");

router.post("/login", (req, res) => UserController.login(req, res));
router.post("/register", (req, res) => UserController.create(req, res));
router.post("/logout", (req, res) => UserController.logout(req, res));

router.get("/me", (req, res) => UserController.me(req, res));
router.put("/me", (req, res) => UserController.updateMe(req, res));
router.delete("/me", (req, res) => UserController.deleteMe(req, res));

router.get("/", (req, res) => UserController.getAll(req, res));
router.post("/", (req, res) => UserController.create(req, res));
router.get("/:id", (req, res) => UserController.read(req, res));
router.put("/:id", (req, res) => UserController.update(req, res));
router.delete("/:id", (req, res) => UserController.delete(req, res));

module.exports = router;
