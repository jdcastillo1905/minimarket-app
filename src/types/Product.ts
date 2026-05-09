export type Product = {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria?: string | null;
  imagenUri?: string | null;
  codigoBarra?: string | null;
};

export type CreateProductInput = Omit<Product, 'id'>;
