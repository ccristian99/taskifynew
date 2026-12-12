const { getSupabase } = require("../config/database");

const FIELD_TO_COLUMN = {
  lastName: "last_name",
  userId: "user_id",
  createdAt: "created_at",
  updatedAt: "updated_at",
  _id: "id",
};

const COLUMN_TO_FIELD = {
  last_name: "lastName",
  user_id: "userId",
  created_at: "createdAt",
  updated_at: "updatedAt",
};

function toColumn(field) {
  return FIELD_TO_COLUMN[field] || field;
}

function fromClient(data = {}) {
  const row = {};

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null || key === "_id") continue;
    row[toColumn(key)] = value;
  }

  if (row.age != null && row.age !== "") {
    row.age = Number(row.age);
  }

  return row;
}

function toClient(row) {
  if (!row) return row;
  if (Array.isArray(row)) return row.map(toClient);

  const mapped = {};

  for (const [key, value] of Object.entries(row)) {
    mapped[COLUMN_TO_FIELD[key] || key] = value;
  }

  mapped._id = row.id;
  mapped.id = row.id;
  delete mapped.password;

  return mapped;
}

class GlobalDAO {
  constructor(table) {
    this.table = table;
  }

  client() {
    return getSupabase().from(this.table);
  }

  async create(data) {
    const { data: document, error } = await this.client()
      .insert(fromClient(data))
      .select()
      .single();

    if (error) throw new Error(`Error creating document: ${error.message}`);
    return toClient(document);
  }

  async read(id) {
    const { data: document, error } = await this.client()
      .select("*")
      .eq("id", id)
      .single();

    if (error || !document) {
      throw new Error("Document not found");
    }

    return toClient(document);
  }

  async update(id, updateData) {
    const { data: document, error } = await this.client()
      .update(fromClient(updateData))
      .eq("id", id)
      .select()
      .single();

    if (error || !document) {
      throw new Error(error?.message || "Document not found");
    }

    return toClient(document);
  }

  async delete(id) {
    const { data: document, error } = await this.client()
      .delete()
      .eq("id", id)
      .select()
      .single();

    if (error || !document) {
      throw new Error("Document not found");
    }

    return toClient(document);
  }

  async getAll(filter = {}, { includePassword = false } = {}) {
    let query = this.client().select("*");

    for (const [key, value] of Object.entries(filter)) {
      if (value === undefined || value === "") continue;
      query = query.eq(toColumn(key), value);
    }

    const { data: documents, error } = await query;

    if (error) throw new Error(`Error getting documents: ${error.message}`);

    const rows = documents || [];
    return includePassword ? rows.map((row) => ({ ...toClient(row), password: row.password })) : rows.map(toClient);
  }
}

module.exports = GlobalDAO;
module.exports.toClient = toClient;
module.exports.fromClient = fromClient;
