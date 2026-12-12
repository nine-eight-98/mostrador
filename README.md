# 🛒 Punto de venta – Mercadito

Sistema de punto de venta para organizar productos, registrar ventas y calcular el total y el vuelto. Lo hice pensando en los mini comercios de mi zona, que no cuentan con ningún sistema de stock.

## Funcionalidades

- Cargar productos con nombre, precio y stock
- Agregar y quitar productos del carrito
- Cálculo automático del total y del vuelto
- Stock actualizado en tiempo real
- Los productos quedan guardados aunque se cierre la página

## Tecnologías

- React
- Vite
- localStorage (para guardar los productos en el navegador)

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

## Próximas mejoras

- Mensajes de error al cargar datos incorrectos
- Editar productos
- Búsqueda por código (y a futuro, lector de código de barras)
- Historial de ventas
- Versión de escritorio instalable