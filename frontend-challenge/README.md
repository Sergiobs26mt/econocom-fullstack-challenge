# Frontend Challenge - Econocom

Este es el proyecto frontend para la prueba técnica de Econocom. Está construido con Angular 16, Angular Material y utiliza la metodología BEM y Atomic Design para organizar los estilos en SCSS.

## Prerrequisitos

Para ejecutar este proyecto necesitas tener instalado en tu sistema:
- [Node.js](https://nodejs.org/) (versión 18.x recomendada para Angular 16)
- [Angular CLI](https://angular.io/cli) versión 16.2.16 (Obligatorio)

Si no tienes Angular CLI instalado globalmente, puedes hacerlo con:
```bash
npm install -g @angular/cli@16.2.16
```

## Instalación

1. Clona o descarga este repositorio.
2. Navega al directorio del frontend:
   ```bash
   cd frontend-challenge
   ```
3. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```

## Ejecución del proyecto en modo desarrollo

Para iniciar el servidor de desarrollo, ejecuta el siguiente comando:

```bash
npm start
```
o
```bash
ng serve
```

Navega a `http://localhost:4200/`. La aplicación se recargará automáticamente si cambias cualquiera de los archivos fuente.

**Nota:** Para que la autenticación funcione correctamente, asegúrate de que el backend (`challenge`) esté en ejecución en `http://localhost:8080`.

## Scripts disponibles

Dentro del directorio del proyecto, puedes ejecutar:

- `npm start`: Inicia el servidor de desarrollo.
- `npm run build`: Construye la aplicación para producción en la carpeta `dist/frontend-challenge`.
- `npm run watch`: Inicia el servidor de desarrollo y re-construye automáticamente al detectar cambios.
- `npm test`: Ejecuta las pruebas unitarias usando Jest.
- `npm run test:watch`: Ejecuta las pruebas unitarias en modo interactivo (watch mode) usando Jest.
- `npm run test:coverage`: Ejecuta las pruebas unitarias y genera un reporte detallado de cobertura de código.

## Arquitectura y Estilos

El proyecto sigue las siguientes metodologías y patrones:

- **Estructura Modular:** Organizado en `core`, `shared`, y `features` (como `auth`).
- **SCSS Global con ITCSS:** La estructura de estilos base, utilidades y variables se encuentra en `src/assets/scss/`. Se usa ITCSS para ordenar los estilos desde lo más genérico a lo más específico.
- **Atomic Design:** Los estilos específicos de los componentes están diseñados en base a átomos, moléculas y organismos (ej. `_login.scss`).
- **Metodología BEM:** Las clases CSS están nombradas usando la convención de Bloque, Elemento, Modificador (ej. `login-page`, `login-page__btn`, `login-page__btn--primary`).
- **Angular Material:** Utilizado como base para los componentes visuales e inputs, con un tema personalizado (`custom-material-theme.scss`) aplicando los colores de marca.

## Funcionalidades implementadas

- **Login Tradicional:** Formulario reactivo con validaciones para correo y contraseña. Comunicación con el backend vía `HttpClient`.
- **SSO (Single Sign-On) Simulado:** Botón "Entrar con SSO" que redirige al flujo de autenticación externo gestionando el retorno en un componente de Callback (`/sso/callback`).

## Cómo probar la aplicación

Asegúrate primero de tener ambos proyectos corriendo: el backend (`localhost:8080`) y este frontend (`localhost:4200`).

### 1. Probar el Login Tradicional
En la pantalla principal (`http://localhost:4200/`), utiliza las siguientes credenciales preparadas en el backend:
- **Email:** `admin@econocom.com`
- **Contraseña:** `Admin1234!`

Si introduces cualquier otro dato, verás cómo el frontend captura el error del servidor y lo muestra en rojo. Con las credenciales correctas, verás el mensaje de éxito en verde.

### 2. Probar la Ampliación (Flujo SSO)
Para probar la segunda fase del challenge:

1. Haz clic en el botón **"ENTRAR CON SSO"**. Esto te redirigirá al backend (`localhost:8080/api/auth/sso`), el cual a su vez intentará enviarte a un dominio simulado (`mock-sso.local`). Como ese dominio no existe, el navegador dará error. **Esto es el comportamiento esperado**.
2. Para simular el retorno exitoso de ese proveedor externo a nuestra web, copia y pega la siguiente URL directamente en tu navegador:
   `http://localhost:4200/sso/callback?code=SIMULATED-SSO-CODE-2026`
3. Al entrar en esa URL, verás el spinner de carga mientras Angular valida el código con el backend, y acto seguido aparecerá la pantalla verde de **"¡Autenticación exitosa!"** confirmando que el flujo funciona correctamente end-to-end.
