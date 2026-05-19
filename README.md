# Built-Diff.gg (frontend)

Frontend en **Next.js (App Router)** para un recomendador de builds de League of Legends.

> Importante: esta app **depende de una API externa**. El frontend llama a:
> - `GET /health`
> - `GET /champions`
> - `GET /items`
> - `POST /recommend`
>
> Por defecto apunta a `http://127.0.0.1:8000`.

## Requisitos

- Node.js **20+** (recomendado)
- `pnpm` (el repo incluye `pnpm-lock.yaml`)

### Instalar Node y pnpm (Windows)

1) Instala Node.js LTS (20+).
2) Activa `pnpm` usando Corepack (incluido con Node moderno):

```powershell
corepack enable
corepack prepare pnpm@latest --activate
pnpm -v
```

## Variables de entorno

- `NEXT_PUBLIC_API_URL`: URL base de tu backend (sin `/` al final recomendado)

Crea un `.env.local` para desarrollo (no se commitea):

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Notas:
- Al ser `NEXT_PUBLIC_*`, Next.js **inyecta** este valor en el bundle del cliente. En la práctica, si cambias `NEXT_PUBLIC_API_URL`, normalmente tendrás que **reconstruir** (`pnpm build`) para que el cambio se refleje.
- Tu backend debe permitir **CORS** desde el dominio donde publiques el frontend.

## Desarrollo local

```bash
pnpm install
pnpm dev
```

La app queda disponible en `http://localhost:3000`.

## Build y ejecución en producción (Node)

1) Instala dependencias y construye:

```bash
pnpm install --frozen-lockfile
pnpm build
```

2) Arranca el servidor:

```bash
# Windows PowerShell
$env:NEXT_PUBLIC_API_URL="https://tu-api.ejemplo.com"; pnpm start

# Linux/macOS
NEXT_PUBLIC_API_URL="https://tu-api.ejemplo.com" pnpm start
```

- Por defecto Next escucha en el puerto `3000`.
- Si tu plataforma te inyecta `PORT`, Next lo respeta automáticamente.

## Despliegue en Vercel (recomendado)

1) Sube el repo a GitHub/GitLab/Bitbucket.
2) En Vercel: **New Project** → importa el repositorio.
3) En **Project Settings → Environment Variables** añade:
   - `NEXT_PUBLIC_API_URL` = `https://tu-api.ejemplo.com`
4) Deploy.

Build settings típicos (Vercel suele autodetectar):
- Install command: `pnpm install`
- Build command: `pnpm build`
- Output: (autodetectado por Next)

## Despliegue en un VPS / servidor (systemd)

Resumen del flujo:

- Compilar en el servidor (o en CI) con `pnpm build`.
- Ejecutar `pnpm start` como servicio.
- Poner un reverse proxy (Nginx/Caddy) delante con HTTPS.

Ejemplo (conceptual) con Nginx:
- Nginx escucha 80/443
- Reenvía a `http://127.0.0.1:3000`

Asegúrate de configurar la variable `NEXT_PUBLIC_API_URL` en el entorno del servicio (y reconstruir si la cambias).

## Checklist de despliegue

- Backend accesible públicamente (y endpoints `/health`, `/champions`, `/items`, `/recommend`).
- `NEXT_PUBLIC_API_URL` configurada (y build hecho con ese valor).
- CORS permitido desde el dominio del frontend.
- (Opcional) Observabilidad: en producción se activa `@vercel/analytics` si se despliega en Vercel.
