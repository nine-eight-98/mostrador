# 🏪 Mostrador – Sistema para mini comercios

Sistema de punto de venta para organizar productos, registrar ventas y calcular el total y el vuelto. Lo hice pensando en los mini comercios de mi zona, que no cuentan con ningún sistema de stock.

**[Probar Mostrador online](https://nine-eight-98.github.io/mostrador/)**

![Pantalla de Caja de Mostrador](capturas/caja.png)

## Funcionalidades

### Caja
- Buscar productos por nombre o escanear su código
- Cálculo automático del total y del vuelto
- Cobro en efectivo, transferencia o fiado

### Productos
- Cargar productos con código, nombre, precio y stock
- Cargar servicios, que no llevan stock (por ejemplo, fotocopias)
- Editar y borrar productos
- Aviso visual cuando quedan 3 unidades o menos

### Clientes
- Ver de un vistazo cuánto debe cada cliente
- Registrar y anular pagos
- Enviar un recordatorio de deuda por WhatsApp

### Historial
- Total del día, separado en efectivo y transferencia
- Total fiado y cobros de fiado del día
- Detalle de cada venta: fecha, productos, medio de pago y total
- Anular ventas y devolver el stock

### Copia de seguridad
- Exportar todos los datos a un archivo para pasarlos a otra computadora
- Importarlos con validación, para no cargar un archivo equivocado

## Tecnologías

- React
- Vite
- Electron (para usarlo como programa de escritorio)
- localStorage (para guardar productos, ventas, clientes y pagos en cada computadora)

## Cómo instalarlo

Para Windows de 64 bits. Funciona sin internet, salvo el recordatorio por WhatsApp.
El instalador no está publicado: lo instalo personalmente en cada comercio, cargo los productos y enseño a usarlo.

## Cómo ejecutarlo en desarrollo

```bash
npm install
npm run dev
```

## Próximas mejoras

- Probar el sistema con un lector de código de barras real