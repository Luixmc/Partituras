import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import MobileNav from "@/components/layout/MobileNav";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import ReadingControls from "@/components/theme/ReadingControls";
import ContentScale from "@/components/theme/ContentScale";
import AvisoSinInternet from "@/components/sinInternet/AvisoSinInternet";
import AltoVisible from "@/components/layout/AltoVisible";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // ── Un usuario DESACTIVADO no entra (P-01) ──
  //
  // Va aqui, y no en el middleware, porque **este perfil ya esta cargado**: la
  // comprobacion no cuesta ni una consulta mas. En el middleware costaba un
  // viaje a la base en cada navegacion y **tumbo la pagina** (ver middleware.ts).
  //
  // 🔴 Se echa SOLO si `active` es exactamente `false`. Si la consulta falla,
  // si llega `null` o si no hay fila, **se deja pasar**. Un fallo al leer un
  // permiso no puede convertirse en «fuera todo el mundo»: el precio de
  // equivocarse aqui es dejar al grupo sin pagina un domingo (L-121).
  if (profile?.active === false) redirect("/salir?cuenta=desactivada");

  return (
    <ThemeProvider>
      {/* `alto-pantalla` y no `h-dvh`: en los navegadores viejos `dvh` no existe,
          el armazón se quedaba sin alto y la barra de abajo acababa al final del
          catálogo (O-102). */}
      <AltoVisible />
      <div className="alto-pantalla flex overflow-hidden bg-slate-50 dark:bg-slate-950">
        {/* Desktop sidebar (plegable) */}
        <DesktopSidebar profile={profile} />

        {/* Main content. El zoom de lectura se aplica solo aquí (ContentScale),
            no a la barra lateral ni a la navegación. */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <ContentScale>{children}</ContentScale>
          {/* Mobile bottom nav */}
          <MobileNav role={profile?.role ?? "viewer"} />
        </main>

        {/* Control de lectura flotante (solo móvil; en escritorio está en la
            barra lateral). Disponible en todas las secciones. */}
        {/* O-106 · En la presentación sube el alto de su pie (`--pie-presentacion`):
            aquí abajo tapaba medio «Siguiente». En lo demás, 0 y queda igual. */}
        <div data-suelo className="fixed bottom-[calc(5rem+var(--pie-presentacion,0px))] right-3 z-30 md:hidden">
          <ReadingControls className="shadow-lg" />
        </div>

        {/* «Copia guardada» / «sin conexión», y el refresco de lo guardado (O-96).
            La hora es la de AHORA en el servidor: si la página llega más vieja,
            salió de lo guardado. */}
        <AvisoSinInternet generado={new Date().toISOString()} usuario={user.id} />
      </div>
    </ThemeProvider>
  );
}
