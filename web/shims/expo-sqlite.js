// Web stub for expo-sqlite
// Returns a minimal database implementation for web

class WebSQLiteDatabase {
  constructor(name) {
    this.name = name;
  }

  async exec(sql, params = []) {
    return [];
  }

  async run(sql, params = []) {
    return { changes: 0 };
  }

  async get(sql, params = []) {
    return null;
  }

  async all(sql, params = []) {
    return [];
  }

  async close() {
    return true;
  }
}

export async function openDatabase(name) {
  return new WebSQLiteDatabase(name);
}

export default {
  openDatabase,
};
