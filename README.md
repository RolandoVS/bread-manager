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
2. En Supabase > SQL Editor, ejecuta en orden:
   - `supabase/migrations/20261209000000_lote1_base.sql`
   - `supabase/seed.sql` (crea la sucursal y los 7 proveedores)
   
   O con la CLI: `npx supabase link` y luego `npx supabase db push`.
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
