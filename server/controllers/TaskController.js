const GlobalController = require("./GlobalController");
const TaskDAO = require("../dao/TaskDAO");

class TaskController extends GlobalController {
  constructor() {
    super(TaskDAO);
  }

  getByUser = async (req, res) => {
    try {
      const items = await this.dao.getAll({ userId: req.params.id });
      res.status(200).json(items);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };
}

module.exports = new TaskController();
