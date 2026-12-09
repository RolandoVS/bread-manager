# BreadManager

App para controlar el pan de la cafetería: inventario, pedidos a proveedores y reportes.
Hecha con Next.js (PWA en español) y Supabase.

## Lotes

| Lote | Contenido | Estado |
| --- | --- | --- |
| 1. Base | Base de datos, login y roles, catálogo de panes y proveedores con precios | Listo |
| 2. Conteo | Formulario de 12:00 y 19:30 y tablero de estado | Pendiente |
| 3. Recordatorios | Push a la hora del conteo y avisos escalados | Pendiente |
| 4. Pedidos | Pedido diario sugerido, aprobación y envío por WhatsApp | Pendiente |
| 5. Recepción y pagos | Contra entrega y conciliación semanal | Pendiente |
| 6. Reportes | Ventas y merma | Pendiente |

## Puesta en marcha

1. Crea un proyecto en [Supabase](https://supabase.com) (plan gratis).
2. Crea las tablas y carga los datos iniciales. Hay dos formas; la **opción A** es la más sencilla.

   **Opción A: desde el navegador (SQL Editor)**

   1. Entra a [supabase.com/dashboard](https://supabase.com/dashboard) y abre tu proyecto.
   2. En el menú de la izquierda, haz clic en **SQL Editor**.
   3. Haz clic en **New query** (o el botón **+**) para abrir una consulta vacía.
   4. En tu computadora, abre el archivo `supabase/migrations/20261209000000_lote1_base.sql`
      con cualquier editor (VS Code, TextEdit), selecciona todo y cópialo.
   5. Pégalo en el editor de Supabase y haz clic en **Run** (o Cmd + Enter).
      Debe decir **Success. No rows returned**. Esto crea las tablas, los roles y los permisos.
   6. Abre otra consulta nueva con **New query**.
   7. Copia todo el contenido de `supabase/seed.sql`, pégalo y haz clic en **Run**.
      Esto crea la sucursal y los 7 proveedores.
   8. Para comprobarlo, ve a **Table Editor** en el menú de la izquierda: debes ver la tabla
      `providers` con 7 filas y `branches` con 1 fila.

   Ejecuta cada archivo **una sola vez** y en ese orden. Si corres la migración dos veces,
   Supabase marcará un error de que los tipos o tablas ya existen; no pasa nada, ya estaban creados.

   **Opción B: desde la terminal (Supabase CLI)**

   Necesitas el *Project ref* de tu proyecto: es el código que aparece en la URL del dashboard
   (`supabase.com/dashboard/project/<project-ref>`) y en **Project Settings > General**.
   También necesitas la contraseña de la base de datos que elegiste al crear el proyecto.

   ```bash
   npx supabase login                         # abre el navegador para iniciar sesión
   npx supabase init                          # crea supabase/config.toml (responde "N" a las preguntas)
   npx supabase link --project-ref <project-ref>   # pide la contraseña de la base de datos
   npx supabase db push --remote --include-seed    # aplica la migración y luego seed.sql
   ```

   Después comprueba en **Table Editor** igual que en el paso 8 de la opción A.

3. Copia `.env.example` como `.env.local` y llena la URL y la llave pública (Project Settings > API).
4. Instala y arranca:

   ```bash
   npm install
   npm run dev
   ```

5. Abre http://localhost:3000 y crea tu cuenta. **La primera cuenta es la del dueño**; las siguientes
   entran como personal y el dueño les asigna su rol en **Equipo**.

Si en Supabase está activada la confirmación por correo (Authentication > Providers > Email),
cada persona debe confirmar su correo antes de entrar.

## Roles

| Rol | Puede |
| --- | --- |
| Personal | Ver el catálogo (y, en el lote 2, hacer conteos) |
| Gerente | Editar panes, proveedores y precios |
| Dueño | Todo lo anterior y asignar roles |

Los permisos se aplican en la base de datos con RLS, no solo en la pantalla.

## Reglas de proveedores

- **Programado**: entrega en días fijos; el pedido debe llegar cierto número de horas antes
  (Nuup 48 h, P23 24 h).
- **Cuando sea**: se pide en cualquier momento y la entrega tarda cierto número de horas
  (Tía, Mariana y Ana Paty 24 h; Ana Torre 48 h; Share the Joy de 2 a 3 días, se planea con 72 h).

Los precios se guardan con fecha de vigencia, así que cambiar un precio conserva el historial.

## Hosting

Vercel (plan Pro para uso comercial) o Cloudflare. Configura las mismas dos variables de entorno.
