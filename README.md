# Minimarket App (Expo + SQLite)

## 1. Objetivo del ejercicio
Construir una app educativa de minimarket con React Native + Expo Router + SQLite local para practicar:
- formularios
- validaciones
- persistencia local
- renderizado de listas

## 2. Requisitos previos
- Node.js LTS instalado
- npm instalado
- Expo Go en dispositivo movil o emulador Android/iOS configurado

## 3. Instalacion
```bash
npm install
```

## 4. Ejecucion
```bash
npx expo start
```

## 5. Estructura de carpetas relevante
```text
app/
  _layout.tsx            # Configuracion de rutas con Expo Router
  index.tsx              # Pantalla principal de Minimarket

src/
  types/
    Product.ts           # Tipos Product y CreateProductInput
  database/
    productRepository.ts # SQLite: crear tabla, insertar, listar y eliminar
  components/
    ProductForm.tsx      # Formulario y validaciones
    ProductCard.tsx      # Tarjeta de producto + eliminar
```

## 6. Flujo de la app
`formulario -> validacion -> SQLite -> listado actualizado`

1. El usuario completa el formulario.
2. Se validan nombre, precio y stock.
3. Si es valido, se inserta en SQLite local.
4. Se recarga el listado para mostrar cambios.

## 7. Comandos utiles
```bash
npm run lint
npm run android
npm run web
```

## 8. Uso paso a paso de la app
1. Inicia la app con `npx expo start` y abre en Expo Go o emulador.
2. Completa nombre, precio en pesos chilenos (entero), stock y categoria opcional.
3. Presiona **Agregar producto** para guardar en SQLite local.
4. Revisa el listado actualizado en la parte inferior.
5. Para eliminar, presiona **Eliminar producto** y confirma la accion en el dialogo.
6. Si ocurre un problema de SQLite, se mostrara un mensaje de error visible en pantalla.

## 9. Nota sobre App.js
Este proyecto usa **Expo Router** (rutas basadas en archivos).  
Por eso la entrada principal vive en `app/` y **no requiere `App.js`**.
