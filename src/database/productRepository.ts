import * as SQLite from 'expo-sqlite';

import type { CreateProductInput, Product } from '@/src/types/Product';

type ProductRow = {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string | null;
};

const DATABASE_NAME = 'minimarket.db';
const TABLE_NAME = 'productos';

let isInitialized = false;
let database: SQLite.SQLiteDatabase | null = null;

async function getDatabase() {
  if (database === null) {
    try {
      const openedDatabase = await SQLite.openDatabaseAsync(DATABASE_NAME);
      database = openedDatabase;
    } catch (error) {
      throw new Error(`No se pudo abrir la base de datos: ${String(error)}`);
    }
  }

  const db = database;

  if (!isInitialized) {
    try {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL,
          precio REAL NOT NULL CHECK(precio > 0),
          stock INTEGER NOT NULL CHECK(stock >= 0),
          categoria TEXT
        );
      `);
      isInitialized = true;
    } catch (error) {
      throw new Error(`No se pudo preparar la tabla de productos: ${String(error)}`);
    }
  }

  return db;
}

function mapRowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    nombre: row.nombre,
    precio: row.precio,
    stock: row.stock,
    categoria: row.categoria,
  };
}

export async function initializeProductTable() {
  try {
    await getDatabase();
  } catch (error) {
    throw new Error(`No se pudo inicializar la base de datos: ${String(error)}`);
  }
}

export async function getAllProducts() {
  try {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ProductRow>(
      `SELECT id, nombre, precio, stock, categoria FROM ${TABLE_NAME} ORDER BY id DESC;`
    );

    return rows.map(mapRowToProduct);
  } catch (error) {
    throw new Error(`No se pudo obtener el listado de productos: ${String(error)}`);
  }
}

export async function insertProduct(product: CreateProductInput) {
  try {
    const db = await getDatabase();
    const normalizedCategory = product.categoria?.trim() ? product.categoria.trim() : null;
    const result = await db.runAsync(
      `INSERT INTO ${TABLE_NAME} (nombre, precio, stock, categoria) VALUES (?, ?, ?, ?);`,
      [product.nombre.trim(), product.precio, product.stock, normalizedCategory]
    );

    return result.lastInsertRowId;
  } catch (error) {
    throw new Error(`No se pudo guardar el producto: ${String(error)}`);
  }
}

export async function deleteProductById(id: number) {
  try {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM ${TABLE_NAME} WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`No se pudo eliminar el producto: ${String(error)}`);
  }
}
