# 🥊 LA VELADITA DEL AÑO 1 — Web Oficial & Sportsbook (V-Coins)

Aplicación web oficial para **La Veladita del Año 1** (*Sábado 12 de diciembre de 2026 · 18:00 CET · Casa de Guille*). Combina una estética oscura y cinematográfica estilo **La Velada del Año** con un motor de apuestas en tiempo real tipo **Sportsbook Parimutuel** basado en moneda virtual gratuita (**V-Coins**, sin dinero real).

---

## ✨ Características Principales

- **Estética Cinematográfica Mobile-First:** Optimizada para abrirse desde enlaces de WhatsApp con barra inferior móvil, cuenta atrás en vivo al 12 de diciembre de 2026, tarjetas VS iluminadas y confeti de victoria.
- **Motor Parimutuel Dinámico (`1.10x` – `10.00x`):** Cuota base equilibrada `1.90x vs 1.90x`, recálculo automático según el volumen de V-Coins en cada esquina, apuesta secundaria opcional de método (`KO/TKO` o `Decisión` con boost `+0.25x`) y mensajes públicos de pique.
- **4 Roles con Paneles Exclusivos:**
  - **Espectador / Apostador (`USER`):** Registro en 10 segundos sin email, recibe **1.000 V-Coins** gratis, cartera personal, muro en vivo y ranking con podio.
  - **Peleador (`FIGHTER` — `/panel-peleador`):** Edita su ficha *Tale of the Tape* y foto, ve su termómetro de confianza y consulta la **Lista de Leales** (quién apostó por él) frente a la **Lista de Enemigos** (quién apostó en su contra). Tiene bloqueado apostar en su propio combate por deportividad (configurable desde Admin).
  - **Juez (`JUDGE` — `/panel-juez`):** Cabina táctil para móvil/tablet con cronómetro auxiliar ringside (asaltos + 45s descanso), puntuación *10-Point Must* round por round (Rounds 1–4), veredicto escrito y publicación oficial.
  - **Organizador (`ADMIN` — `/admin`):** Cambia estados en directo (`PROXIMAMENTE` → `APUESTAS_ABIERTAS` → `EN_DIRECTO` → `FINALIZADO`), **oficializa ganadores y liquida V-Coins atómicamente (idempotente)**, edita peleadores/fotos, gestiona roles y resetea contraseñas olvidadas.

---

## 🛠️ Stack Tecnológico

- **Framework:** Next.js 15 (App Router) + TypeScript estricto
- **Estilos y Gráficas:** Tailwind CSS v4 + Framer Motion + Lucide React + Recharts + Canvas Confetti
- **Base de Datos:** PostgreSQL + Prisma ORM v6 (100% compatible con **Neon**, **Supabase** y **Vercel Postgres**)
- **Autenticación:** Usuario + contraseña (`bcryptjs`) + sesión JWT firmada con `jose` en cookie `httpOnly`

---

## 🚀 Paso 1: Conectar una Base de Datos PostgreSQL Gratuita (Neon o Supabase)

### Opción A: Neon (Recomendada — 1 minuto, gratis)
1. Entra en [neon.tech](https://neon.tech) y crea una cuenta gratuita.
2. Crea un proyecto llamado `la-veladita-1` (región `Europe / Frankfurt` o `Madrid`).
3. En el panel principal de Neon pulsa **Connect** y copia la cadena de conexión (`Connection string` con `sslmode=require`).

### Opción B: Supabase (Gratis)
1. Entra en [supabase.com](https://supabase.com) y crea un proyecto nuevo.
2. Ve a **Project Settings → Database → Connection string → URI** (usa Transaction/Session Pooler en puerto `6543` con `?pgbouncer=true` para producción en Vercel, o puerto `5432` directo para migraciones).

### Configurar tu archivo `.env` local
Copia `.env.example` a `.env` en la raíz del proyecto y pega tu `DATABASE_URL` y un `JWT_SECRET` seguro:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://usuario:password@ep-ejemplo.eu-central-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="cambia-esto-por-una-clave-larga-y-aleatoria-de-32-caracteres"
```

> 💡 **Alternativa sin cuenta en la nube para probar en tu PC al instante:** Puedes ejecutar `npx prisma dev` en una terminal; Prisma levantará un servidor PostgreSQL local automáticamente y te mostrará la `DATABASE_URL` local.

---

## 🗄️ Paso 2: Ejecutar las Migraciones y el Seed Oficial

Instala las dependencias, sincroniza el esquema con PostgreSQL y carga la cartelera oficial de **La Veladita del Año 1**:

```bash
# 1. Instalar dependencias (ejecuta automáticamente `prisma generate`)
npm install

# 2. Crear las tablas e índices en PostgreSQL
npx prisma db push
# (O si prefieres historial formal de migraciones: npx prisma migrate dev --name init)

# 3. Cargar los 5 combates, 10 peleadores, jueces, admin y apuestas de ejemplo
npm run db:seed

# 4. Arrancar en local
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

### 🔑 Cuentas Pre-cargadas en el Seed (`prisma/seed.ts`)

| Rol | Usuario(s) | Contraseña | Acceso Especial |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin` | `veladita2026` | `/admin` (Centro de Control total) |
| **JUDGE** | `juez1`, `juez2` | `juez2026` | `/panel-juez` (Tarjetas Round 1–4) |
| **FIGHTER** | `nico`, `tomi`, `xavi`, `piccino`, `leo`, `michelle`, `josema`, `salva`, `loren`, `boro` | `boxeo2026` | `/panel-peleador` (Mi Rincón + Leales/Enemigos) |
| **USER / VIP** | `guille` *(VIP)*, `marcos`, `lucia` | `amigos2026` | `/perfil`, `/apuestas`, `/ranking` |

> ⚠️ **Importante antes de pasar el enlace por WhatsApp:** Entra en `/admin` → pestaña **Usuarios, Roles y Claves** y cambia la contraseña de `admin`, `juez1`, `juez2` y de cada peleador para que solo cada persona entre en su cuenta real.

---

## 📸 Paso 3: Cómo Poner las Fotos Reales con Recorte Épico

Tienes **dos formas súper cómodas** de poner las fotos reales de los 10 amigos:

### Forma 1: Subir desde el móvil sin tocar código (Panel Admin o Panel Peleador)
1. Haz la foto a cada peleador en guardia de boxeo y quítale el fondo en 2 segundos (manteniendo pulsado al sujeto en Fotos de iPhone/Android o usando [remove.bg](https://www.remove.bg)).
2. Entra como `admin` en `/admin` → pestaña **Peleadores y Fotos** (o que cada peleador entre en `/panel-peleador`).
3. Pulsa **Subir Foto**, elige la imagen de tu galería y dale a **Guardar**. La web la optimiza automáticamente a formato WebP ligero y la guarda en la base de datos.

### Forma 2: Guardar los PNGs en `/public/fighters/`
1. Guarda las fotos recortadas sin fondo (`.png` o `.webp`, proporción vertical recomendada `500x620px`) dentro de la carpeta:
   ```text
   /public/fighters/
   ├── nico.png
   ├── tomi.png
   ├── xavi.png
   ├── piccino.png
   ├── leo.png
   ├── michelle.png
   ├── josema.png
   ├── salva.png
   ├── loren.png
   └── boro.png
   ```
2. En `/admin` → **Peleadores y Fotos**, actualiza el campo de ruta a `/fighters/nico.png` (o cámbialo en `prisma/seed.ts` antes de hacer seed). Mientras no haya foto real, se muestran automáticamente las siluetas iluminadas por defecto (`/fighters/*.svg`).

---

## ☁️ Paso 4: Subir a GitHub y Desplegar en Vercel

1. **Sube el proyecto a tu repositorio de GitHub:**
   ```bash
   git remote add origin https://github.com/TU_USUARIO/la-veladita-del-ano-1.git
   git branch -M main
   git push -u origin main
   ```
2. Entra en [vercel.com](https://vercel.com) con tu cuenta de GitHub y pulsa **Add New... → Project**.
3. Importa el repositorio `la-veladita-del-ano-1`.
4. En la sección **Environment Variables** de Vercel añade exactamente:
   - `DATABASE_URL` → Tu URL PostgreSQL de Neon / Supabase.
   - `JWT_SECRET` → Una clave secreta larga y aleatoria (ej. `veladita_casa_guille_2026_super_clave_secreta_99`).
5. Pulsa **Deploy**. Gracias a `"postinstall": "prisma generate"` y `"build": "prisma generate && next build"`, Vercel compilará y publicará tu web a la primera.
6. Comparte el enlace `.vercel.app` por el grupo de WhatsApp con el botón **"Pasar por WhatsApp"** de la portada. ¡Que suene la campana! 🔔🥊
