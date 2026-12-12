const GlobalController = require("./GlobalController");
const UserDAO = require("../dao/UserDAO");

const COOKIE_NAME = "taskify_user";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

class UserController extends GlobalController {
  constructor() {
    super(UserDAO);
  }

  currentUserId(req) {
    return req.cookies?.[COOKIE_NAME];
  }

  login = async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          message: "Email and password are required",
        });
      }

      const users = await this.dao.getAll({ email, password }, { includePassword: true });
      const user = users[0];

      if (!user) {
        return res.status(401).json({
          message: "Invalid email or password",
        });
      }

      res.cookie(COOKIE_NAME, user._id, cookieOptions);

      res.status(200).json({
        message: "Login successful",
        token: String(user._id),
        user: {
          id: user._id,
          _id: user._id,
          email: user.email,
          name: user.name,
          firstName: user.name,
          lastName: user.lastName,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        message: "Internal server error",
      });
    }
  };

  me = async (req, res) => {
    const id = this.currentUserId(req);
    if (!id) {
      return res.status(401).json({ message: "No autenticado" });
    }

    try {
      const user = await this.dao.read(id);
      res.status(200).json(user);
    } catch (error) {
      res.status(401).json({ message: "No autenticado" });
    }
  };

  updateMe = async (req, res) => {
    const id = this.currentUserId(req);
    if (!id) {
      return res.status(401).json({ message: "No autenticado" });
    }

    req.params.id = id;
    return this.update(req, res);
  };

  deleteMe = async (req, res) => {
    const id = this.currentUserId(req);
    if (!id) {
      return res.status(401).json({ message: "No autenticado" });
    }

    try {
      const user = await this.dao.delete(id);
      res.clearCookie(COOKIE_NAME, { path: "/" });
      res.status(200).json(user);
    } catch (error) {
      res.status(404).json({ message: error.message });
    }
  };

  logout = async (_req, res) => {
    res.clearCookie(COOKIE_NAME, { path: "/" });
    res.status(200).json({ message: "Sesión cerrada" });
  };
}

module.exports = new UserController();
