const GlobalDAO = require("./GlobalDAO");

class TaskDAO extends GlobalDAO {
  constructor() {
    super("tasks");
  }
}

module.exports = new TaskDAO();
