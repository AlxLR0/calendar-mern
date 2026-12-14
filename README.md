# Dayflow

## Conectar el backend

1. Copia `.env.template` como `.env` en la raíz del proyecto.
2. Confirma que `VITE_API_URL` apunte a la API, incluyendo `/api`.
3. Instala dependencias y ejecuta la aplicación:

```powershell
npm install
npm run dev
```

La aplicación usa `x-token` para autenticarse y guarda el token junto con el UID y el nombre de la sesión en `localStorage`. El backend debe filtrar `GET /events` por el usuario autenticado. En `controllers/events.js`, `getEventos` debe consultar:

```js
const eventos = await Evento.find({ user: req.uid }).populate('user', 'name');
```

Sin ese filtro, el servidor envía los eventos de todas las cuentas. El frontend rechazará mostrarlos si detecta un propietario distinto, pero el filtro del servidor es necesario para proteger realmente esos datos.

## Validación local

```powershell
npm test
npm run lint
npm run build
```
