const GlobalDAO = require("./GlobalDAO");

class UserDAO extends GlobalDAO {
  constructor() {
    super("users");
  }
}

module.exports = new UserDAO();
