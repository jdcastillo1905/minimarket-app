import type { CreateProductInput, Product } from '@/src/types/Product';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('minimarket.db');

let isInitialized = false;

function init() {
  if (!isInitialized) {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        precio REAL NOT NULL,
        stock INTEGER NOT NULL,
        categoria TEXT,
        imagenUri TEXT,
        codigoBarra TEXT
      );
    `);
    isInitialized = true;
  }
}

export function initializeProductTable() {
  try {
    init();
  } catch (e) {
    throw new Error('Error inicializando DB: ' + String(e));
  }
}

export function getAllProducts(): Product[] {
  try {
    init();
    const result = db.getAllSync(`
      SELECT * FROM productos ORDER BY id DESC;
    `);
    return result as Product[];
  } catch (e) {
    throw new Error('Error obteniendo productos: ' + String(e));
  }
}

export function insertProduct(product: CreateProductInput) {
  try {
    init();
    db.runSync(
      `INSERT INTO productos (nombre, precio, stock, categoria, imagenUri, codigoBarra) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        product.nombre,
        product.precio,
        product.stock,
        product.categoria ?? null,
        product.imagenUri ?? null,
        product.codigoBarra ?? null,
      ]
    );
  } catch (e) {
    throw new Error('Error insertando: ' + String(e));
  }
}

export function deleteProductById(id: number) {
  try {
    init();
    db.runSync(`DELETE FROM productos WHERE id = ?`, [id]);
  } catch (e) {
    throw new Error('Error eliminando: ' + String(e));
  }
}