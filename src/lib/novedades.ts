// ─────────────────────────────────────────────────────────────
// El comunicado de cambios que ven los MÚSICOS, en /novedades.
//
// Está separado de la página a propósito: añadir una tanda nueva es
// escribir una entrada aquí, sin tocar el dibujo.
//
// 🔴 QUÉ VA Y QUÉ NO VA AQUÍ. Isaac lo dijo el 2026-08-21:
// «no menciones nada de los cambios del administrador, ya que no lo
// van a usar ellos, sino que me des la información que sí les
// interesa». → **Nada de gestión de cuentas, filtros de administrador,
// copias de seguridad, claves ni compilaciones.** Solo lo que nota
// alguien que abre la página para tocar.
//
// Y se escribe en su idioma, no en el del código: «el arco de la
// ligadura se quedaba corto», no «se corrigió el cálculo de posición».
// El detalle técnico vive en CLAUDE.md, que es otro documento y para
// otra gente.
// ─────────────────────────────────────────────────────────────

/**
 * Si algo es NUEVO o si estaba ARREGLADO cambia lo que el músico tiene
 * que hacer: buscar un botón que antes no existía, o simplemente
 * volver a confiar en algo que fallaba. Por eso se marca.
 */
export type TipoCambio = "nuevo" | "arreglado";

export type Cambio = {
  tipo?: TipoCambio;
  titulo: string;
  /** Párrafos de explicación. Admiten <strong>, <em> y <code>. */
  detalle?: string[];
  /** Comparación antes/después, para lo que se entiende mejor viéndolo. */
  /**
   * Una tabla dentro del cambio.
   *
   * 🔴 `comparativa: true` es lo que hace que la columna del MEDIO salga
   * tachada, como «lo que decía antes». **Hay que pedirlo**: antes se tachaba
   * siempre la del medio, por POSICIÓN, y en cuanto llegó una tabla de datos
   * normales —«la canción va en / tú lees / cuántas hay»— salió tachado justo
   * el dato importante. Lo vio Isaac el 2026-08-22.
   */
  tabla?: { cabecera: string[]; filas: string[][]; comparativa?: boolean };
};

export type Seccion = {
  titulo: string;
  /**
   * Una línea de «qué vas a encontrar aquí», para el mapa de arriba.
   *
   * 🔴 Es lo que pidió Isaac el 2026-08-21 leyendo la página: «creo que el
   * orden mejor sería mencionar los cambios por secciones y que de ahí se
   * desglosen los demás… veo que hay algunos enredos». Sin esto, el mapa
   * sería una lista de títulos que no dice si te interesa entrar.
   */
  resumen: string;
  cambios: Cambio[];
};

export type Tanda = {
  /** Cómo se lee la fecha en pantalla. */
  fecha: string;
  /** Para ordenar y para el atributo `datetime`. */
  iso: string;
  entrada: string;
  /** Aviso corto bajo la entrada. Admite las mismas etiquetas. */
  nota?: string;
  secciones: Seccion[];
};

/** De más reciente a más antigua. */
export const TANDAS: Tanda[] = [
  {
    "fecha": "16 de diciembre de 2026",
    "iso": "2026-12-16",
    "entrada": "Los botones <strong>Anterior</strong> y <strong>Siguiente</strong> del culto ya no quedan tapados al bajar por la canción.",
    "secciones": [
      {
        "titulo": "Nada encima de los botones",
        "resumen": "Los números de las casillas y el control de tamaño ya no tapan los botones de abajo.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Al bajar por una canción, los números de casilla (1, 2) salían encima de Anterior y Siguiente.",
            "detalle": [
              "En las canciones con <strong>casillas de 1.ª y 2.ª vez</strong>, al bajar por la canción el «1» y el «2» se veían <strong>por encima</strong> de los botones Anterior y Siguiente del culto, y también encima de la barra de arriba de la canción (la del título). Ahora pasan <strong>por debajo</strong>, como el resto de los acordes."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "En el teléfono, el control de tamaño tapaba medio botón Siguiente.",
            "detalle": [
              "Dentro del culto, el cuadrito flotante <strong>− 100 % + ☾</strong> quedaba encima de la mitad del botón <strong>Siguiente</strong>. Ahora, en esa pantalla, se pone <strong>justo encima</strong> de los botones. En las demás pantallas sigue donde siempre."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "14 de noviembre de 2026",
    "iso": "2026-11-14",
    "entrada": "En pantalla completa ya puedes ver <strong>las notas de la escala</strong> de la canción, en <strong>iPhone</strong> el botón de pantalla completa por fin hace algo, y con la <strong>letra del teléfono agrandada</strong> los acordes ya no se ven diminutos.",
    "secciones": [
      {
        "titulo": "Teléfonos con la letra agrandada",
        "resumen": "Si tienes la letra del teléfono en grande, los acordes de la pantalla completa ya no se encogen.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Con la letra del teléfono en grande, los acordes salían diminutos y con mucho espacio vacío.",
            "detalle": [
              "Si tienes la letra del teléfono agrandada (en el tamaño más grande), en la pantalla de tocar los <strong>títulos de las secciones</strong> crecían y se partían en dos o tres renglones, y para que la canción cupiera los <strong>acordes se encogían</strong> y quedaba mucho espacio entre uno y otro. En «Amigo De Dios» bajaban a menos de la tercera parte de su tamaño.",
              "Ahora el título de cada sección va en <strong>una sola línea</strong> (si es largo, termina en «…») y los márgenes van con el tamaño de los acordes. Con la letra del teléfono al doble, los acordes se ven <strong>más del doble de grandes</strong> que antes. Con la letra normal se ve igual que siempre."
            ]
          }
        ]
      },
      {
        "titulo": "Las notas de la escala",
        "resumen": "Un botón «Escala» junto a ♭ y ♯ enseña las 7 notas del tono en el que estás leyendo.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Botón «Escala» en la pantalla de tocar.",
            "detalle": [
              "Junto a los botones <strong>♭</strong> y <strong>♯</strong> del tono hay uno nuevo, <strong>Escala</strong>. Al tocarlo, arriba de la canción salen <strong>las 7 notas de la escala</strong>: en <strong>G</strong>, G A B C D E F#; en tono menor, la escala <strong>natural</strong> (en <strong>Em</strong>, E F# G A B C D).",
              "Sigue al tono: si subes o bajas con ♭ y ♯, o eliges <strong>Trompeta</strong> en «Tu instrumento», la escala cambia con los acordes.",
              "En <strong>pantalla completa</strong> el botón está en los ajustes (la chapa del tono), y la escala se queda a la vista aunque cierres los ajustes. Se recuerda en tu aparato: si la dejas puesta, sale en todas las canciones. Funciona en el PC y en el teléfono."
            ]
          }
        ]
      },
      {
        "titulo": "Pantalla completa en iPhone",
        "resumen": "En iPhone el botón ya no se queda quieto: esconde las barras de la página.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "En iPhone el botón de pantalla completa no hacía nada.",
            "detalle": [
              "El iPhone no deja poner una página en pantalla completa (solo los videos), y eso pasa también con Chrome en el iPhone. Ahora, en vez de no hacer nada, el botón <strong>esconde las barras de la propia página</strong> y la canción se ve igual que en la pantalla completa del PC.",
              "La primera vez sale un aviso: para que ocupe <strong>toda</strong> la pantalla, instala la página desde Safari con <strong>Compartir → Añadir a pantalla de inicio</strong>, y ábrela desde ese icono."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "4 de noviembre de 2026",
    "iso": "2026-11-04",
    "entrada": "La barra de <strong>Cultos · Catálogo</strong> ya queda fija abajo en todos los aparatos, y en pantalla completa la letra se puede agrandar <strong>el doble</strong>.",
    "secciones": [
      {
        "titulo": "La barra de abajo, siempre a la vista",
        "resumen": "En los aparatos de navegador viejo ya no hay que bajar hasta el final del catálogo para cambiar de pestaña.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "La barra de abajo ya no se va al final de la página.",
            "detalle": [
              "En algunos teléfonos y tablets (los de navegador más viejo) la barra de <strong>Cultos · Catálogo…</strong> no se quedaba abajo en la pantalla: había que bajar <strong>hasta el final del catálogo</strong> para encontrarla. Ahora se queda fija abajo en todos los aparatos."
            ]
          }
        ]
      },
      {
        "titulo": "Más grande en pantalla completa",
        "resumen": "El botón + de la pantalla completa llega ahora al 800 %.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "La letra en pantalla completa se agranda el doble.",
            "detalle": [
              "En <strong>pantalla completa</strong>, el botón <strong>+</strong> ahora agranda hasta <strong>800 %</strong> (antes paraba en 400 %). Sigue subiendo de a poco con cada toque, y el botón de <strong>ajustar a pantalla</strong> la devuelve al tamaño automático.",
              "Al abrir una canción se ve igual que antes: solo cambia hasta dónde puedes agrandarla tú."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "23 de octubre de 2026",
    "iso": "2026-10-23",
    "entrada": "En el teléfono ya <strong>no se corta ningún acorde</strong>: lo que no cabe baja a otra línea dentro de su compás.",
    "secciones": [
      {
        "titulo": "Ningún acorde cortado en el teléfono",
        "resumen": "Si un compás o una casilla no cabe, sus acordes bajan a otra línea en vez de cortarse.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Los acordes ya no se cortan por el borde.",
            "detalle": [
              "En el teléfono, sobre todo con la letra al <strong>90 %</strong> (las secciones en dos columnas), <strong>42 de las 98 canciones</strong> tenían algún acorde cortado, y varias también en pantalla completa: una casilla <strong>1ª/2ª vez</strong> o un compás largo no cabía y se perdía lo de la derecha.",
              "Ahora, si algo no cabe, <strong>sus acordes bajan a otra línea dentro del mismo compás</strong>, y los compases de una casilla bajan <strong>dentro de la misma casilla</strong>, que sigue entera con su borde y su número. Lo que ya cabía se ve igual que antes.",
              "Una <strong>ligadura</strong> que une varios acordes con un solo arco no se parte, para no romper el arco: en «Fiesta» y «Tengo Victoria» puede asomar un poco cortada en el teléfono."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "22 de octubre de 2026",
    "iso": "2026-10-22",
    "entrada": "Las canciones y los cultos ya se pueden abrir <strong>sin internet</strong>: se guardan solos en el teléfono o la tablet y abren aunque no haya señal.",
    "secciones": [
      {
        "titulo": "Tocar sin internet",
        "resumen": "El catálogo y los cultos se guardan solos en tu aparato; sin señal siguen abriendo.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Las canciones se guardan solas en tu aparato.",
            "detalle": [
              "No hay que hacer nada: al abrir la página <strong>con internet</strong> y con tu cuenta, en menos de un minuto se guarda <strong>todo</strong> en tu teléfono o tablet: los cultos, el catálogo, <strong>cada canción y su pantalla completa</strong>, y Letras y Melodía si las ves. Sin avisos ni botones, y con cualquier cuenta: administrador, músico o lector. Ocupa unos <strong>33 MB</strong> en el aparato y gasta unos <strong>4 MB de datos</strong>.",
              "Sin señal se abre todo eso, y a pantalla completa —la del culto o la de una canción— se <strong>pasa de canción</strong> como siempre. La búsqueda del catálogo también funciona, por título y autor.",
              "Lo guardado <strong>se pone al día solo</strong> al abrir la página con internet: como mucho una vez al día, y cada vez que hay cambios en la página."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Aviso de «copia guardada», con su fecha.",
            "detalle": [
              "Si la página que ves salió de lo guardado porque no había señal (o la red no contestaba), abajo sale <strong>«Copia guardada · hoy, 8:15 a. m.»</strong>. Así sabes que puede no ser la última versión: si alguien corrigió la canción después, la verás cuando vuelva la señal.",
              "El aviso entero sale <strong>una sola vez</strong> cada vez que abres la página sin señal. Al pasar a otra canción o a otra pantalla queda solo un <strong>iconito</strong> abajo a la derecha (el wifi tachado): tócalo y vuelve a salir el aviso con la fecha. La <strong>×</strong> lo encoge a ese iconito. Si cierras la app y la abres otra vez sin señal, el aviso entero sale de nuevo.",
              "Sin internet <strong>no funciona</strong>: oír la melodía, ni editar o guardar canciones. Si abres algo que no está guardado, la página te lo dice en vez de quedarse en blanco."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Al cerrar sesión se borra lo guardado.",
            "detalle": [
              "Para que una tablet compartida no siga enseñando las canciones a quien no tiene cuenta. Al volver a entrar con internet, se guardan solas otra vez."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "En iPad o iPhone: instala la página.",
            "detalle": [
              "Safari borra lo guardado si pasan <strong>7 días sin abrir</strong> la página. Para que no pase, ábrela en Safari, toca <strong>Compartir → «Añadir a pantalla de inicio»</strong>, y entra con tu cuenta desde ese icono: ahí se guardan solas."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "20 de octubre de 2026",
    "iso": "2026-10-20",
    "entrada": "Ya se puede eliminar una canción, avisando de qué cultos se cae. Y al cambiar una canción de tono, la lista solo trae las tonalidades de su mismo modo, sin repetir la original.",
    "secciones": [
      {
        "titulo": "Eliminar una canción",
        "resumen": "Los administradores ya pueden borrar una canción, y la página avisa de lo que se va con ella.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Botón «Eliminar canción» en la pestaña Edición.",
            "detalle": [
              "Está debajo de «Guardar cambios», y solo lo ven los administradores.",
              "Antes de borrar, la página pregunta y dice <strong>de qué cultos se va a quitar</strong> la canción, y que con ella se van sus versiones en otras tonalidades y las notas privadas y favoritos que los músicos tengan de ella. <strong>No se puede deshacer.</strong> Si solo quieres esconderla, sigue estando «Borrador»."
            ]
          }
        ]
      },
      {
        "titulo": "Cambiar de tono, sin cambiar de modo",
        "resumen": "Las listas de tonalidades respetan si la canción es mayor o menor.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Solo las tonalidades del mismo modo de la canción.",
            "detalle": [
              "Al <strong>agregar otra tonalidad</strong> a una canción, y al elegir el <strong>tono de una canción en el culto</strong>, antes salían las 24 tonalidades juntas, mayores y menores.",
              "Ahora la página mira el tono de la canción: si está en <strong>mayor</strong>, ofrece las 12 mayores; si está en <strong>menor</strong>, las 12 menores. Así no se pasa una canción en C a Am sin querer, que no es cambiarle el tono sino el carácter."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "El tono original ya no se ofrece como «otra» tonalidad.",
            "detalle": [
              "Una canción en D dejaba <strong>agregar una versión en D</strong>, que es la misma canción repetida. Ahora su tono original sale en la lista marcado <strong>«· original»</strong> y no se puede elegir. En el culto pasa igual dentro de «Transponer»: para tocarla en su tono se sigue eligiendo <strong>«Orig.»</strong>, arriba.",
              "Y al revés: si al editar una canción le pones como tonalidad un tono que <strong>ya tiene versión guardada</strong>, la página te avisa debajo del campo. Puedes guardar igual."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "4 de octubre de 2026",
    "iso": "2026-10-04",
    "entrada": "Los menús se ven como el resto de la página, el calderón ya trae su punto en el teléfono, y el cambio de tono no se salta acordes.",
    "secciones": [
      {
        "titulo": "Los menús, con el diseño de la página",
        "resumen": "Las listas para elegir (instrumento, «Lees como», colores de sección…) ya no son las del navegador.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Las listas para elegir ya se ven como el resto de la página.",
            "detalle": [
              "Antes, al abrir una lista —el <strong>instrumento</strong> del reproductor, <em>Lees como</em> en la melodía, los <strong>colores de sección</strong>— salía la del navegador: distinta en cada aparato y, en modo oscuro, a veces con letra blanca sobre blanco.",
              "Ahora la dibuja la página, con sus colores, en claro y en oscuro. En el <strong>teléfono</strong> se abre como una hoja desde abajo, más fácil de acertar con el dedo; para cerrarla, toca fuera."
            ]
          }
        ]
      },
      {
        "titulo": "Signos que faltaban en el teléfono",
        "resumen": "El calderón salía sin su punto en algunos teléfonos, y con él los puntillos.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El calderón ya trae su punto.",
            "detalle": [
              "En algunos teléfonos el calderón salía <strong>solo con el arco, sin el punto</strong>. Era un detalle de cómo se dibujaba el punto, que ciertos navegadores no entendían.",
              "Ese mismo punto es el de los <strong>puntillos</strong> de las figuras y el de los silencios de corchea, así que si en tu teléfono te faltaban, también vuelven."
            ]
          }
        ]
      },
      {
        "titulo": "El cambio de tono, completo",
        "resumen": "Algunas líneas no cambiaban de tono, y alguna palabra de la letra sí lo hacía.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Ya no se queda ningún acorde en el tono original.",
            "detalle": [
              "Si una línea empezaba con una nota amarilla —por ejemplo <code>&lt;C&gt; (x3) | Bm7 | G</code>—, <strong>sus acordes no cambiaban de tono</strong>: se quedaban en el original mientras el resto de la canción sí se movía.",
              "Y al revés: una palabra de la letra que empezara por A, B, C, D, E, F o G se tomaba por acorde. «<em>Tengo un Dios</em>» llegó a salir «<em>Tengo un Bbios</em>».",
              "Las dos cosas están arregladas, tanto en las versiones guardadas como cuando el culto cambia el tono al vuelo."
            ]
          }
        ]
      },
      {
        "titulo": "Los cultos, con todas sus categorías",
        "resumen": "Cada canción del culto enseña todas sus categorías, no solo la primera.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Una canción con varias categorías ya las muestra todas en el culto.",
            "detalle": [
              "En el catálogo se veían todas, pero en la página de un culto salía <strong>solo la principal</strong>. Ahora salen todas, igual que en el catálogo."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "24 de septiembre de 2026",
    "iso": "2026-09-24",
    "entrada": "La melodía ya no es solo para quien administra: la ve todo el mundo.",
    "secciones": [
      {
        "titulo": "La melodía, abierta para todos",
        "resumen": "La sección de melodía estaba oculta mientras se hacía. Ya la puede ver cualquiera con cuenta.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Ya puedes ver la melodía.",
            "detalle": [
              "La sección <strong>Melodía</strong> estaba escondida mientras se construía: solo la veía quien administra. Ya está terminada —se escribe, se escucha, se lee a pantalla completa y sale en el PDF del culto—, así que <strong>se abre para todos</strong>.",
              "La verás en la barra de la izquierda y como una pestaña más dentro de cada canción.",
              "⚠️ <strong>Escribirla sigue siendo cosa de quien administra</strong>: tú la lees y la escuchas, pero no la puedes cambiar sin querer.",
              "De momento hay <strong>una sola canción</strong> con melodía escrita. Irán apareciendo según se vayan escribiendo."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "17 de septiembre de 2026",
    "iso": "2026-09-17",
    "entrada": "El PDF del culto sale en tu tono y con la melodía. Y los colores de sección pintan la franja entera.",
    "secciones": [
      {
        "titulo": "El PDF del culto, en TU tono",
        "resumen": "Quien toca trompeta puede guardarse el PDF ya transpuesto, y sale también la melodía.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "El PDF sale en el tono de tu instrumento.",
            "detalle": [
              "A pantalla completa la canción ya te salía transpuesta si tocas <strong>trompeta</strong> (o clarinete, o saxo tenor). Pero el PDF salía siempre en el tono del grupo, así que <strong>en papel no te servía</strong>.",
              "Ahora el PDF tiene el mismo botón <em>Como suena / Trompeta</em>, y <strong>respeta lo que ya elegiste</strong> tocando: no hay que decirlo dos veces.",
              "Cada canción lleva <strong>los dos tonos</strong>: «Tono: G · suena F». Así nadie discute el tono en mitad del culto: tú lees G y el grupo toca en F."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Y el PDF lleva la melodía.",
            "detalle": [
              "Si la canción tiene melodía escrita, el <strong>pentagrama sale en el PDF</strong>, debajo de los acordes, y <strong>en el mismo tono</strong> que ellos.",
              "Hoy solo hay <strong>una canción</strong> con melodía escrita, así que de momento se nota en esa. A medida que se vayan escribiendo, irán apareciendo solas."
            ]
          }
        ]
      },
      {
        "titulo": "El silencio ya no se monta sobre el acorde",
        "resumen": "El signo de silencio se salía de su casilla por abajo y pisaba el nombre del acorde.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El silencio, dentro de su casilla.",
            "detalle": [
              "El signo de silencio se dibujaba <strong>el doble de alto que su casilla</strong>, así que se salía por arriba y por abajo — y lo de abajo caía encima del nombre del acorde.",
              "Ya no: se ve del mismo tamaño de siempre, pero <strong>por abajo no sobresale nada</strong>. Lo notas en cualquier canción que lleve silencios escritos, como «Hay Poder En La Alabanza».",
              "En la barra de botones y en el editor de melodía el signo <strong>no cambia de tamaño</strong>: sigue igual que antes."
            ]
          }
        ]
      },
      {
        "titulo": "El color, en toda la franja de la sección",
        "resumen": "Se pinta la barra donde va el nombre, para separar una sección de la siguiente de un vistazo.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Las secciones sin nombre también llevan su franja.",
            "detalle": [
              "Las secciones que no tienen nada escrito entre corchetes se quedaban con la franja gris de siempre, en medio de las de color: parecía que les faltaba algo y dejaban de separarse de la de al lado.",
              "Ahora también llevan franja, en <strong>gris marcado</strong>. No es un color del arcoíris a propósito: significa <em>esta no está clasificada</em>, y así no se confunde con «Intro», «A» o «Final»."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Ahora se pinta la franja, no solo el nombre.",
            "detalle": [
              "Cuando se estrenó, el color iba en <strong>el nombre</strong> de la sección. Se veía poco: tocando, con la tablet a un metro, unas letras de color no separan nada.",
              "Ahora se pinta <strong>la franja entera</strong> donde va ese nombre, así que se ve de un golpe dónde acaba una sección y empieza la otra. Los acordes siguen negros sobre blanco, como siempre.",
              "Si lo tenías apagado, sigue apagado. Y si lo tenías encendido, no hay que hacer nada: ya sale así."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "La lista de colores ya se lee en modo oscuro.",
            "detalle": [
              "Al desplegar el botón de la paleta 🎨 con la página en oscuro, las opciones salían casi invisibles y solo se leía la señalada. Ya se leen las cuatro."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "13 de septiembre de 2026",
    "iso": "2026-09-13",
    "entrada": "Cada sección puede salir de su color, si tú quieres. Y el calderón vuelve a tener su punto.",
    "secciones": [
      {
        "titulo": "Un color para cada sección, si tú quieres",
        "resumen": "El nombre de cada sección puede salir de un color distinto. Lo eliges tú, en tu aparato.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Cada sección, de su color.",
            "detalle": [
              "Lo pidió <strong>Carlos</strong>: que la intro salga verde, la parte A roja, y así, para encontrar de un vistazo dónde vas mientras tocas. Ahora se pinta <strong>el nombre de la sección</strong> —«Intro», «A (a tus pies...)», «Final»—; los acordes se quedan negros, que es como se leen mejor.",
              "<strong>Viene apagado y lo enciendes tú.</strong> Hay un botón con una paleta 🎨 en la ficha de la canción y en la barra de pantalla completa: eliges <em>Sin colores</em>, <em>Suaves</em>, <em>Fuertes</em> o <em>Solo el principio y el final</em>.",
              "<strong>Es tuyo y de tu aparato:</strong> lo que elijas no le cambia la pantalla a nadie más, y si tocas con el teléfono y con la tablet, cada uno lleva lo suyo.",
              "En el <strong>PDF no sale</strong>, a propósito: se imprime en blanco y negro y los colores saldrían grises."
            ]
          }
        ]
      },
      {
        "titulo": "El calderón, con su punto",
        "resumen": "El signo de alargar el acorde salía como un arco pelado; ya se le ve el punto debajo.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El calderón ya se le ve el punto.",
            "detalle": [
              "El calderón —el arco con un punto debajo, el que dice que ese acorde se alarga— salía con el punto <strong>pegado al arco</strong>, así que en la tablet los dos se juntaban y parecía un arco a secas.",
              "Ahora el arco va un poco más alto y el punto un poco más abajo: <strong>se ve separado</strong>, como tiene que ser. Se nota en cualquier canción que lleve un acorde alargado, por ejemplo en el «Final»."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "10 de septiembre de 2026",
    "iso": "2026-09-10",
    "entrada": "La melodía ya se reproduce entera, y suena mientras la escribes.",
    "secciones": [
      {
        "titulo": "Las canciones, solo para quien tiene cuenta",
        "resumen": "Sin cuenta ya no se pueden leer las canciones desde fuera; el enlace de los cultos sigue igual.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Sin cuenta ya no se leen las canciones.",
            "detalle": [
              "Hasta hoy, alguien con conocimientos podía leer las canciones publicadas —con sus acordes— desde fuera de la página, sin iniciar sesión. <strong>Ya no:</strong> sin cuenta no se lee nada.",
              "<strong>El enlace de los cultos que se comparte por WhatsApp sigue funcionando igual</strong>, sin cuenta: el que lo recibe ve ese culto y nada más. Para quien entra con su cuenta no cambia nada."
            ]
          }
        ]
      },
      {
        "titulo": "El tempo se guarda con la canción",
        "resumen": "El tempo del reproductor ya no vuelve a 80: se guarda con la melodía y vale para todos.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El tempo de la melodía se guarda.",
            "detalle": [
              "El tempo del reproductor volvía siempre a 80. Ahora, en el editor de melodía, el tempo que dejes <strong>se guarda con «Guardar melodía»</strong> y es el de esa canción <strong>para todos</strong>: el reproductor arranca ahí, también a pantalla completa.",
              "Cambiar el tempo cuenta como cambio sin guardar: se enciende el botón y, si te vas, te avisa. Si alguien lo cambia mientras toca a pantalla completa, vale solo para ese rato."
            ]
          }
        ]
      },
      {
        "titulo": "Tus notas privadas en cada canción",
        "resumen": "Cada músico puede apuntar lo suyo en cada canción, y solo lo ve él.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "«Mis notas»: tus apuntes en cada canción, solo para ti.",
            "detalle": [
              "Cada músico puede escribir sus propias notas en cada canción —«la toco en G», «entro en el segundo compás», «aquí subo una octava»—. Van en un recuadro amarillo, <strong>«Mis notas»</strong>, en la ficha de la canción, con su botón de guardar.",
              "🔒 <strong>Son solo tuyas:</strong> nadie más las ve, <strong>ni quien administra la página</strong>. Eso no lo decide la pantalla: lo impide la base de datos.",
              "<strong>A pantalla completa y en los cultos</strong> tu nota sale arriba de la canción, en pequeño, para leerla mientras tocas. Si escribes una nota y te vas sin guardarla, te avisa.",
              "Las tienen <strong>los músicos y los administradores</strong>. Si tu cuenta es de lector y quieres usarlas, pídele a quien lleva la página que te ponga como músico."
            ]
          }
        ]
      },
      {
        "titulo": "Las pestañas de la canción, enteras en el teléfono",
        "resumen": "En el teléfono, las pestañas de la canción ya caben: se reparten en dos filas.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Las pestañas ya no se salen de la pantalla del teléfono.",
            "detalle": [
              "En el teléfono, la fila de pestañas de la canción (Vista, Edición, Letra, Melodía, Pantalla completa) no cabía: «Pantalla completa» salía cortada y la página se movía de lado. Ahora se reparten en <strong>dos filas</strong> y se ven todas. En el ordenador no cambia nada."
            ]
          }
        ]
      },
      {
        "titulo": "Todas las duraciones para la melodía, y botones que se ven",
        "resumen": "Las 15 duraciones —con puntillo y con doble puntillo— en botones grandes, con la figura dibujada.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Las 15 duraciones, en botones grandes.",
            "detalle": [
              "<strong>Las 15 duraciones</strong>: cada figura —semicorchea, corchea, negra, blanca y redonda— <strong>sin puntillo, con puntillo y con doble puntillo</strong>. Antes faltaban siete, entre ellas la negra con doble puntillo.",
              "<strong>Botones más grandes</strong>, con la figura dibujada como la que se ve encima de los acordes, y ordenados en un cuadro: <strong>una columna por figura y una fila por puntillos</strong>. Al pasar el ratón dicen su nombre completo.",
              "Los demás botones del editor de melodía también son más grandes, y más fáciles de pulsar con el dedo en la tablet.",
              "<strong>La barra ocupa menos alto</strong>: el resto de los botones va en dos filas al lado del cuadro de duraciones, así queda más sitio para el pentagrama. En el teléfono se ponen uno debajo de otro."
            ]
          }
        ]
      },
      {
        "titulo": "La armadura en el pentagrama donde se escribe la melodía",
        "resumen": "El pentagrama para escribir la melodía ya lleva los sostenidos o bemoles del tono.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "La armadura del tono, junto a la clave.",
            "detalle": [
              "El pentagrama donde se pincha para escribir la melodía <strong>ya lleva la armadura del tono</strong>: en una canción en Re salen el fa# y el do# junto a la clave, igual que en una partitura.",
              "<strong>Una nota sin alteración suena según la armadura</strong>, como ya pasaba: en Re, un fa suena sostenido. Ahora además <strong>se ve por qué</strong>. Para un fa natural, el botón ♮."
            ]
          }
        ]
      },
      {
        "titulo": "La cuenta antes de empezar, y el volumen",
        "resumen": "Un compás de golpes antes de que entre la melodía, y el volumen del sonido.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "La cuenta de entrada y el volumen.",
            "detalle": [
              "<strong>Botón «Cuenta»</strong> en el reproductor: antes de que entre la melodía suena <strong>un compás de golpes</strong> —«1, 2, 3, 4»—, con el número en grande, para entrar a tiempo. Suena aunque el metrónomo esté apagado. Al repetir o al seguir desde la pausa ya no vuelve a contar.",
              "<strong>Volumen</strong> con − y +, de 10 en 10. Vale para el reproductor y para la nota que suena al escribir. El 100 % es como sonaba hasta ahora.",
              "La cuenta y el volumen <strong>se recuerdan</strong> en tu aparato, como el instrumento."
            ]
          }
        ]
      },
      {
        "titulo": "La melodía ya se reproduce entera",
        "resumen": "Un reproductor como el de flat.io: reproducir, pausar, tempo, metrónomo y repetir, con la nota que suena pintada de azul.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Un reproductor encima de la melodía.",
            "detalle": [
              "<strong>Reproducir, pausar y detener</strong>, el <strong>tempo</strong> (con − y +; empieza en 80), el <strong>metrónomo</strong>, <strong>repetir</strong> al terminar, y elegir <strong>🎺 trompeta o 🎹 piano</strong>.",
              "<strong>La nota que suena se pinta de azul</strong> en el pentagrama, y si se sale de la pantalla, la página la sigue. La barra de botones se queda arriba mientras tanto.",
              "Está en la pestaña <strong>Melodía</strong> y <strong>a pantalla completa</strong>. A pantalla completa suena <strong>en el tono del culto</strong>; y si lees como trompeta, la ves un tono arriba pero <strong>suena en el tono de todos</strong>.",
              "Al pasar de canción, se calla. ⚠️ <strong>Necesita internet</strong>, igual que el sonido de cada nota.",
              "Sigue siendo, por ahora, solo para quien administra."
            ]
          }
        ]
      },
      {
        "titulo": "El logo de la iglesia al entrar",
        "resumen": "La pantalla para iniciar sesión lleva ahora el logo de La Casa de mi Padre.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "El logo de la iglesia al iniciar sesión.",
            "detalle": [
              "Al entrar a la página, arriba sale ahora <strong>el logo de La Casa de mi Padre</strong>, en vez del signo musical que había."
            ]
          }
        ]
      },
      {
        "titulo": "La melodía ya suena mientras la escribes",
        "resumen": "Al colocar una nota en el pentagrama, suena: así sabes al momento si es la que querías.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Cada nota que colocas, suena.",
            "detalle": [
              "Al escribir una melodía, <strong>la nota suena en cuanto la pones</strong> — y también al subirla o bajarla con las flechas, al arrastrarla o al ponerle un sostenido o un bemol. Así sabes al momento si es la que querías.",
              "Suena <strong>como en la partitura de verdad</strong>: respeta el tono de la canción —en Re mayor, el fa suena sostenido aunque no se lo pongas— y un sostenido sigue valiendo hasta la barra del compás.",
              "Puedes elegir cómo suena: <strong>🎺 trompeta, 🎹 piano o 🔇 sin sonido</strong>. Se recuerda en tu aparato.",
              "⚠️ <strong>Necesita internet</strong>: los sonidos se bajan la primera vez (unos 25 KB por nota) y luego quedan guardados."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "La melodía ya se guarda.",
            "detalle": [
              "Hasta hoy la melodía se podía escribir y mirar, pero <strong>no guardar</strong>: faltaba prepararle su sitio en la base de datos. <strong>Ya está</strong>, y el botón «Guardar melodía» funciona.",
              "Sigue siendo, por ahora, <strong>solo para quien administra</strong>, mientras se escriben las melodías. Cuando estén, se abre para todos."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "7 de septiembre de 2026",
    "iso": "2026-09-07",
    "entrada": "Ya puedes marcar tus canciones favoritas.",
    "secciones": [
      {
        "titulo": "Tus canciones favoritas, en las tres pantallas",
        "resumen": "Marca con el corazon las canciones que tocas, y filtra el catalogo para ver solo esas.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Ya puedes marcar tus canciones favoritas.",
            "detalle": [
              "Cada cancion tiene un <strong>corazon</strong> arriba a la derecha. Pulsalo y esa cancion queda entre las tuyas. Esta en el <strong>catalogo, en Letras y en Melodias</strong>.",
              "Arriba, junto a las categorias, esta el boton <strong>«Mis favoritas»</strong>: pulsalo y el catalogo te deja solo las que marcaste. Vuelve a pulsarlo y salen todas.",
              "🔴 <strong>Son TUYAS.</strong> Cada musico tiene las suyas y nadie ve las de los demas — eso no lo decide la pantalla, lo impide la base de datos."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "5 de septiembre de 2026",
    "iso": "2026-09-05",
    "entrada": "Buscar es mas facil: filtra mientras escribes y encuentra las canciones con tilde aunque las escribas sin tilde.",
    "secciones": [
      {
        "titulo": "Buscar es mas facil: sin Enter y sin tildes",
        "resumen": "La busqueda va filtrando mientras escribes, y encuentra las canciones con tilde aunque las escribas sin tilde.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Ya no hace falta darle a Enter.",
            "detalle": [
              "<strong>Apenas empiezas a escribir, la lista se va filtrando sola</strong> — en el catalogo, en Letras y en Melodias. Si prefieres darle a Enter, sigue funcionando igual."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Las canciones con tilde salen aunque las busques sin tilde.",
            "detalle": [
              "Escribe <strong>aqui</strong> y sale «Aquí Te Esperaré». Escribe <strong>navegare</strong> y sale «Yo Navegaré». <strong>23 de las 72 canciones</strong> llevan tilde o ñ en el titulo, asi que esto pasaba mucho.",
              "Vale en <strong>todas</strong> las busquedas: el catalogo, Letras, Melodias y el buscador de canciones cuando armas un culto.",
              "✅ Y la <strong>ñ</strong> se respeta: «año» sigue siendo «año», no «ano»."
            ]
          }
        ]
      },
      {
        "titulo": "El puntillo se puede escribir como punto",
        "resumen": "Ademas del numero, ahora se puede teclear el puntillo con un punto: «:2.» y «:2..».",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Escribir una duracion con puntillo es ahora mucho mas corto.",
            "detalle": [
              "Al escribir a mano, el puntillo se puede poner <strong>como un punto</strong>, igual que en una partitura: <code>:2.</code> es blanca con puntillo y <code>:2..</code> con doble puntillo.",
              "Lo pidio Isaac porque la semicorchea con doble puntillo se escribia <code>:0.4375</code>, que es impracticable. Ahora es <code>:0.25..</code>",
              "✅ <strong>La forma de siempre sigue valiendo igual</strong> —<code>:3.5</code>, <code>:1.75</code>…— y <strong>los botones no cambian</strong>. Esto es solo para quien escribe a mano."
            ],
            "tabla": {
              "cabecera": [
                "Se escribe",
                "Es lo mismo que",
                "Y es"
              ],
              "filas": [
                [
                  ":2.",
                  ":3",
                  "blanca con puntillo"
                ],
                [
                  ":2..",
                  ":3.5",
                  "blanca con doble puntillo"
                ],
                [
                  ":0.25..",
                  ":0.4375",
                  "semicorchea con doble puntillo"
                ]
              ]
            }
          }
        ]
      },
      {
        "titulo": "La barra entre compases se ve mas",
        "resumen": "La raya que separa un compas de otro es ahora del doble de gruesa.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Se distingue mejor donde acaba un compas y empieza el siguiente.",
            "detalle": [
              "Isaac lo pidio: <em>«que sea mas notorio un compas y otro»</em>. La raya pasa de <strong>1 a 2 puntos</strong> de grosor.",
              "✅ <strong>Los acordes no se mueven ni un pelo:</strong> el grosor va por dentro del compas, asi que ocupa lo mismo que antes. Comprobado midiendo el culto entero en dos pantallas."
            ]
          }
        ]
      },
      {
        "titulo": "El doble puntillo ya se dibuja entero",
        "resumen": "El segundo puntillo de una figura salia cortado por la mitad.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El segundo puntillo salia cortado.",
            "detalle": [
              "En «Simplemente Alaba», la <strong>blanca con doble puntillo</strong> del Intro dibujaba el primer punto redondo y <strong>el segundo a medias</strong>, como una medialuna.",
              "La causa: los dos puntos no cabian en el recuadro donde se dibuja la figura — al segundo <strong>le faltaba sitio y el navegador le cortaba un tercio</strong>. Ahora van un poco mas juntos y <strong>caben los dos enteros</strong>.",
              "Se arreglo tambien en los <strong>silencios</strong>, que tenian el mismo problema aunque todavia no se veia en ninguna cancion. <strong>La figura ocupa exactamente lo mismo que antes</strong>, asi que no se mueve nada de la pagina."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "4 de septiembre de 2026",
    "iso": "2026-09-04",
    "entrada": "En el telefono a pantalla completa ya se ven todos los acordes, y tocar uno ya no te pasa de cancion.",
    "secciones": [
      {
        "titulo": "Ninguna seccion sobresale ya",
        "resumen": "Un cuadro se hacia mas alto que los demas por partir en dos lineas algo que si cabia a lo ancho.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Una seccion salia mas alta que las demas sin necesidad.",
            "detalle": [
              "Cuando un compas lleva una anotacion escrita —por ejemplo <code>&lt;Voz Guitar Hit-Hat&gt;</code>—, la pagina le daba el mismo sitio que a un compas con un solo acorde. Como no le alcanzaba, la anotacion <strong>se partia en dos lineas</strong> y el cuadro entero crecia de alto y <strong>sobresalia</strong> respecto a las demas secciones.",
              "Medido en «Tengo Victoria» a pantalla completa: ese cuadro media <strong>334 puntos donde los demas median 189</strong>… y lo que necesitaba a lo ancho eran <strong>749 de los 895 que habia</strong>. <strong>Cabia de sobra.</strong>",
              "<strong>Ahora cada anotacion pide el ancho que necesita</strong> y las demas casillas se reparten el resto. Solo se parte en dos lineas si de verdad no cabe."
            ]
          }
        ]
      },
      {
        "titulo": "Las secciones ya no se parten cuando caben",
        "resumen": "Una seccion que cabe entera en una fila se partia en dos y dejaba media casilla vacia.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "La pagina partia secciones que cabian, y por eso los acordes no aprovechaban el espacio.",
            "detalle": [
              "Una seccion que cabe justo en una fila se partia igual en dos cuadros —el segundo con su «(sigue)»—, y las dos mitades estiraban dos acordes en media pantalla. <strong>En el culto del domingo pasaba en 12 secciones.</strong>",
              "La causa: para decidir si caben, la pagina redondeaba el ancho de <strong>cada compas por separado</strong> y comparaba la suma con el ancho de la fila. Cada compas subia unos poquitos pixeles, y con tres o cuatro la suma ya se pasaba… aunque en pantalla cupieran perfectos.",
              "<strong>Ahora quien decide es el navegador:</strong> la pagina le pregunta cuantas filas hace de verdad y parte solo por ahi. Medido en tres pantallas distintas, con las 8 canciones del culto: <strong>de 12 cortes de mas a ninguno</strong>."
            ],
            "tabla": {
              "cabecera": [
                "",
                "Antes",
                "Ahora"
              ],
              "filas": [
                [
                  "Una seccion de 3 compases que cabe",
                  "se partia en 2 + 1",
                  "queda entera"
                ],
                [
                  "Cortes de mas en el culto",
                  "12",
                  "ninguno"
                ],
                [
                  "Secciones que si se parten",
                  "18",
                  "9 — las que de verdad no caben"
                ]
              ],
              "comparativa": true
            }
          }
        ]
      },
      {
        "titulo": "En el telefono ya no te tapan los acordes",
        "resumen": "A pantalla completa las barras de arriba y de abajo se encogieron, y tocar un acorde ya no te pasa de cancion.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Tocar un acorde de la parte de abajo ya no te pasa a la siguiente cancion.",
            "detalle": [
              "Las barras de arriba y de abajo <strong>flotaban por encima de los acordes</strong> y se escondian solas. Al tocar un acorde de la franja de abajo, el dedo las despertaba primero y el toque acababa cayendo en el boton «Siguiente»: <strong>se te pasaba la cancion en mitad del culto</strong>. Arriba pasaba lo mismo con los botones del tono.",
              "<strong>Ahora las barras tienen su propio sitio y ya no se montan encima de la cancion</strong>, asi que ningun toque en un acorde puede acabar en un boton."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Las barras se encogieron: te devuelven un tercio de la pantalla.",
            "detalle": [
              "Medido en un telefono en horizontal (1200 x 540 puntos), que es como lo usa Isaac: las barras ocupaban <strong>200 puntos de 540</strong> —un 37 % de la pantalla— y ademas tapaban los acordes que quedaban debajo. Ahora ocupan <strong>74</strong>, y <strong>no tapan nada</strong>.",
              "La barra de arriba pasa de <strong>tres filas a una</strong>: salir, la cancion y el tono, que es lo que hay que ver mientras se toca."
            ],
            "tabla": {
              "cabecera": [
                "",
                "Antes",
                "Ahora"
              ],
              "filas": [
                [
                  "La barra de arriba",
                  "135 puntos (tres filas)",
                  "37 puntos (una fila)"
                ],
                [
                  "La barra de abajo",
                  "65 puntos",
                  "37 puntos"
                ],
                [
                  "Sitio libre para los acordes",
                  "340 puntos, y con acordes tapados debajo",
                  "466 puntos, todos a la vista"
                ]
              ],
              "comparativa": true
            }
          },
          {
            "tipo": "nuevo",
            "titulo": "El tono, el tamaño, las columnas y tu instrumento estan ahora detras de la chapa del tono.",
            "detalle": [
              "A pantalla completa, <strong>pulsa la chapa del tono</strong> —la que dice «E», «G»…— y se abren los mandos de siempre: subir y bajar medio tono, el tamaño de la letra, las columnas, la letra y la melodia, y tu instrumento. Se cierran pulsando otra vez o tocando fuera.",
              "<strong>El tono sigue siempre a la vista</strong>, porque es lo que se mira de un vistazo mientras se toca."
            ]
          }
        ]
      },
      {
        "titulo": "Las secciones con casillas ya pasan al lado",
        "resumen": "Una seccion con casillas de 1ª y 2ª vez se apretaba en su cuadro en vez de pasar al siguiente.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Las casillas { }1 { }2 no dejaban que la seccion pasara al cuadro siguiente.",
            "detalle": [
              "La seccion se apretaba en dos filas dentro de su propio cuadro. Se veia sobre todo <strong>en el telefono</strong>.",
              "La causa: la pagina contaba <strong>cuantos compases caben en una fila</strong>… y no todos miden lo mismo. Medido en «Es Por Tu Gracia»: los compases normales miden entre 104 y 161 pixeles, y <strong>la casilla de 2ª vez mide 526 — ella sola llena la fila entera</strong>.",
              "<strong>Ahora la pagina mide el ANCHO de cada compas</strong>, no cuantos son. En esa cancion pasa de 2 cuadros apretados a <strong>3 que caben perfectos</strong>. ✅ Y donde todos los compases miden igual no cambia nada: ocho con sitio para seis se siguen repartiendo 4 y 4."
            ]
          }
        ]
      },
      {
        "titulo": "El signo de repeticion, en su sitio",
        "resumen": "En 22 canciones el «:|» se iba solo a otra linea en vez de cerrar el compas.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El «:|» se quedaba colgando en una linea aparte.",
            "detalle": [
              "Pasaba en <strong>22 canciones</strong>, y se veia sobre todo <strong>en el telefono</strong> al agrandar la letra para aprovechar la pantalla: el signo del final de la repeticion se iba debajo de los acordes, solo.",
              "La causa: cuando el <code>:|</code> va pegado a una casilla de 1ª/2ª vez, la pagina creaba <strong>un compas vacio</strong> que solo llevaba el signo — y ese hueco contaba como un compas mas al repartir la seccion. <strong>Ahora el signo cierra el compas anterior</strong>, como en una partitura.",
              "✅ <strong>No se perdio nada:</strong> se compararon las 72 canciones y las 13 versiones en otro tono una a una — los <strong>3.388 acordes</strong> siguen ahi y las <strong>330 repeticiones</strong> tambien."
            ]
          }
        ]
      },
      {
        "titulo": "Ya no se pierde lo que estas escribiendo",
        "resumen": "Crear una cancion, escribir una melodia o tocar una version ya avisan antes de que se pierda.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Al crear una cancion nueva ya no se pierde el trabajo.",
            "detalle": [
              "Antes escribias el titulo, el tono y <strong>todos los acordes</strong>, pulsabas «volver» o cerrabas la pestaña… <strong>y se perdia todo, sin avisar</strong>. Ahora pregunta antes de salir.",
              "Y lo mismo con <strong>la melodia</strong> y con <strong>las versiones en otro tono</strong>, que se guardan con su propio boton."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Cambiar de pestaña tambien cuenta como salir.",
            "detalle": [
              "Ir de «Melodia» a «Letra» —o de «Edicion» a «Melodia»— <strong>se llevaba por delante lo que no habias guardado</strong>. Ahora pregunta."
            ]
          }
        ]
      },
      {
        "titulo": "Los avisos ya son de la pagina",
        "resumen": "Cuando la pagina pregunta antes de borrar algo, sale con su propio diseno y el boton en rojo.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Se acabo el cartel gris del navegador.",
            "detalle": [
              "Cuando la pagina te pregunta algo antes de borrar, ya sale con <strong>su propio diseno</strong> — el mismo cuadro del aviso de «Cambios sin guardar». Antes salia el cartel del navegador, ese que empieza con «partituras-blush.vercel.app dice…».",
              "<strong>Y el boton que borra sale en ROJO.</strong> Es la unica pista que se lee <strong>antes</strong> de pulsar: con todo del mismo color, eliminar un culto se veia igual que guardar cambios.",
              "Vale en los tres sitios donde la pagina pregunta: al eliminar un culto, al eliminar una version en otro tono, y al regenerar los acordes de una version — este ultimo <strong>ahora avisa de que se pierden los ajustes que hayas hecho a mano</strong>. La tecla Escape cierra el aviso."
            ]
          }
        ]
      },
      {
        "titulo": "Instalala como app",
        "resumen": "Se instala desde el propio navegador, sin bajar nada de ninguna tienda, y ya gira de lado.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Se puede instalar en el telefono, en la tablet y en el computador.",
            "detalle": [
              "Se abre <strong>como una app</strong>: con su icono y <strong>sin la barra de direcciones</strong> del navegador. No hay que bajar nada de ninguna tienda.",
              "<strong>Android: tiene que ser con CHROME.</strong> Menu de tres puntos → «Anadir a pantalla de inicio» → <strong>«Instalar»</strong>. Con <strong>Brave</strong> el boton dice lo mismo pero <strong>no instala la app</strong>: deja un acceso directo que abre dentro del navegador, con el escudito de Brave en el icono.",
              "<strong>Se sabe que fue bien por tres cosas:</strong> sale un aviso de «Anadiendo Partituras…» con barra de progreso, el icono queda <strong>limpio, sin escudo</strong>, y aparece <strong>en el menu de aplicaciones</strong> con las demas — no solo en el escritorio.",
              "<strong>Computador</strong> (Chrome, Edge): un icono de instalar <strong>en la barra de direcciones</strong>, a la derecha.",
              "<strong>iPhone</strong>: tiene que ser con <strong>Safari</strong> — Compartir → <strong>«Anadir a pantalla de inicio»</strong>."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "La app se quedaba en vertical.",
            "detalle": [
              "Estaba puesta para abrirse <strong>solo de pie</strong>, asi que girabas el telefono y no pasaba nada — y en el culto se lee <strong>de lado</strong>.",
              "Ahora <strong>sigue al aparato</strong>: lo giras y gira. Vertical para buscar una cancion, horizontal para tocar.",
              "⚠️ <strong>Si ya la tenias instalada, desinstalala y vuelve a instalarla.</strong> Esa configuracion se lee <strong>al instalar</strong>, asi que la copia que ya tengas puesta no se entera sola."
            ]
          },
          {
            "titulo": "Se actualiza sola, pero todavia no sirve sin internet.",
            "detalle": [
              "Con internet siempre pide lo ultimo al servidor, asi que ves los cambios sin hacer nada.",
              "⚠️ Lo que <strong>no</strong> hace: la app abre sin datos, pero <strong>las canciones no cargan</strong>, porque viven en el servidor."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "3 de septiembre de 2026",
    "iso": "2026-09-03",
    "entrada": "Empieza la parte de la melodia en pentagrama, para la trompeta. Todavia no esta abierta.",
    "nota": "<strong>Para tocar hoy no cambia nada.</strong> Esto es una parte nueva que todavia no esta abierta, y se cuenta aqui para que sepas que viene.",
    "secciones": [
      {
        "titulo": "La melodia en pentagrama (en preparacion)",
        "resumen": "Se puede escribir la melodia de una cancion nota por nota, y leerla en el tono de la trompeta.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "La melodia se escribe sobre un pentagrama de verdad, con el raton.",
            "detalle": [
              "Nota por nota, <strong>pinchando</strong> —o con el dedo en la tablet—: poner, mover, borrar, insertar en medio, deshacer, sostenidos y bemoles, silencios, ligaduras y las ocho duraciones.",
              "Quien prefiera teclearla tambien puede: hay un boton para <strong>escribirla a mano</strong>."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Va por secciones, como la letra.",
            "detalle": [
              "Se escribe seccion por seccion —Intro, A, Coro— con las etiquetas <strong>ya puestas</strong>, para que quien toca <strong>sepa por donde va</strong>. La seccion que se quede vacia es que no se toca ahi."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Se lee «como suena» o «como la lee la trompeta».",
            "detalle": [
              "Un tono arriba y con su armadura, para que <strong>la trompeta no tenga que transportar de cabeza</strong>."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "A pantalla completa, un boton que va rotando: acordes → letra → melodia.",
            "detalle": [
              "Es el mismo boton de la letra, ahora con <strong>una parada mas</strong>. Solo aparece en las canciones que tengan algo que enseñar, y <strong>se queda en el modo que elijas</strong> al pasar de cancion."
            ]
          },
          {
            "titulo": "Todavia no esta abierta.",
            "detalle": [
              "Aparece solo para quien administra, mientras se escriben las melodias. Cuando esten, <strong>se abre para todos</strong> — igual que se hizo con las letras."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "2 de septiembre de 2026",
    "iso": "2026-09-02",
    "entrada": "Las secciones largas se acomodan solas a la pantalla, y las canciones cortas por fin la llenan.",
    "secciones": [
      {
        "titulo": "Las secciones largas se acomodan solas",
        "resumen": "Escribes la sección entera y la página la reparte; ya no hay que partirla en dos a mano.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Ya no hace falta partir una sección en dos para que quepa.",
            "detalle": [
              "Escribes la sección <strong>entera</strong> —tu <code>[C]</code> con sus ocho compases, sin repetir la etiqueta— y la página <strong>mira cuántos compases caben en una línea y la reparte sola</strong> entre los cuadros.",
              "Lo que sigue cae en el cuadro siguiente, respetando cómo tengas puesta la lectura (por filas o por columnas), y el trozo que continúa se marca con <strong>«(sigue)»</strong> para que no te pierdas.",
              "<strong>Se adapta al aparato y al tamaño de letra:</strong> en el computador a pantalla completa una sección de diez compases sale en dos cuadros de cinco; con la ventana a la mitad, en cuatro más pequeños; y en el teléfono, donde no cabría bien de ninguna manera, <strong>se deja entera</strong> como se ha visto siempre."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Si tú marcas el corte, manda el tuyo.",
            "detalle": [
              "Escribiendo un <code>;</code> dentro de la sección, ahí se corta y la página <strong>no la reorganiza</strong>. Sirve para cuando el corte es una decisión musical y no de espacio."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Y la repetición queda mejor escrita.",
            "detalle": [
              "Al partir sola, el <code>|:</code> abre en el primer cuadro y el <code>:|</code> cierra en el último: <strong>una sola repetición</strong>, no dos, que es lo que salía al partirlo a mano."
            ]
          }
        ]
      },
      {
        "titulo": "Los acordes aprovechan toda la pantalla",
        "resumen": "La cuadrícula llega de borde a borde, y ni los silencios ni las casillas de 1ª y 2ª vez se estiran de más.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "La cuadrícula ya usa el ancho completo del monitor.",
            "detalle": [
              "Antes se paraba a mitad de camino y <strong>dejaba los lados en blanco</strong>, por mucho que agrandaras la ventana. Ahora llega de borde a borde: <strong>más compases por fila</strong> y menos hace falta que la sección se parta.",
              "Y el <strong>nombre del autor no sale al presentar</strong> —ni en pantalla completa ni fuera de ella—: ese renglón se lo lleva la música."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Los silencios se comían el compás.",
            "detalle": [
              "Un silencio de compás entero se llevaba hasta el <strong>80% del ancho</strong> de una sección para dibujar un solo símbolo. Ahora cada compás ocupa según <strong>cuánto hay que dibujar</strong>, así que el silencio ocupa lo que un acorde."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Las casillas de 1ª y 2ª vez hinchaban la sección.",
            "detalle": [
              "A lo ancho y a lo alto. El número de casilla era además <strong>más grande que los propios acordes</strong> y estiraba de alto toda la fila — por eso los compases de al lado salían con hueco arriba y abajo.",
              "Y un compás con silencio salía más alto que los demás: <strong>175 píxeles contra 155</strong>. Ahora todos miden exactamente lo mismo."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Lo que no cabe pasa siempre a la casilla siguiente.",
            "detalle": [
              "Aunque sea <strong>un solo compás</strong>. Antes había un tope que dejaba algunas secciones sin repartir."
            ]
          }
        ]
      },
      {
        "titulo": "Las canciones cortas ya llenan la pantalla",
        "resumen": "El ajuste automático de tamaño tenía un tope y se quedaba corto.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Una canción con poca estructura se quedaba pequeña.",
            "detalle": [
              "Quedaba <strong>media pantalla en blanco</strong> por más que quisieras agrandarla: el ajuste automático chocaba contra un tope. Ahora puede crecer <strong>el doble</strong> que antes."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "28 de agosto de 2026",
    "iso": "2026-08-28",
    "entrada": "Dos cosas que estorbaban al escribir: una al meter una canción nueva y otra al ponerle la letra.",
    "secciones": [
      {
        "titulo": "Al crear o editar una canción",
        "resumen": "La vista previa ya separa las secciones también cuando la canción es nueva.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Al crear una canción, la vista previa no separaba las secciones.",
            "detalle": [
              "Salía <strong>todo en una sola cuadrícula</strong>, con <code>[Intro]</code>, <code>[Coro]</code> y demás dibujados dentro como si fueran acordes.",
              "Al editar una canción ya guardada sí funcionaba. Ahora <strong>funciona en las dos</strong>: cada sección con su título encima, igual que al leerla."
            ]
          }
        ]
      },
      {
        "titulo": "Al escribir las letras",
        "resumen": "El campo se estira con el texto, sin tener que arrastrar la esquina.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "El campo de la letra no crecía solo.",
            "detalle": [
              "Había que <strong>arrastrar la esquina de abajo</strong> para ver lo que llevabas escrito. Ahora se estira con el texto, igual que el de los acordes."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "22 de agosto de 2026",
    "iso": "2026-08-22",
    "entrada": "Un arreglo que se nota tocando, algo nuevo para quien toca trompeta, y unas cuantas cosas de debajo del capó.",
    "secciones": [
      {
        "titulo": "Al escribir las letras",
        "resumen": "Pasar de canción ya no te saca de la pestaña, y avisa antes de perder lo que llevabas escrito.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Pasar de canción te sacaba de la pestaña «Letra».",
            "detalle": [
              "Estabas escribiendo la letra, pulsabas <strong>siguiente</strong> y la página te devolvía a los acordes. Había que volver a entrar en Letra en cada canción.",
              "Ahora <strong>se queda en la pestaña en la que estás</strong>, y vale igual para Vista, Edición y Letra — vengas del catálogo o de un culto."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Y lo peor: pasar de canción PERDÍA la letra sin avisar.",
            "detalle": [
              "El aviso de <strong>«tienes cambios sin guardar»</strong> solo funcionaba en el modo de editar acordes, no en el de la letra. Escribías una estrofa, pulsabas la flecha, y el texto se iba sin decir nada.",
              "Ahora avisa en los dos. Y <strong>«descartar»</strong>, que descartaba todo menos la letra, también quedó arreglado."
            ]
          }
        ]
      },
      {
        "titulo": "Al leer los acordes",
        "resumen": "El tono al que transportas ya se escribe como se lee: nada de acordes en bemoles cuando la canción está en sostenidos.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Al subir o bajar el tono, los acordes salían mal escritos.",
            "detalle": [
              "Si bajabas una canción de <code>F</code> a <code>E</code>, arriba ponía <strong>Tono: E</strong> — bien — pero debajo los acordes salían <code>Dbm</code>, <code>Gbm7</code>, <code>Abm7</code>. Estaban escritos como si el tono fuera <code>Fb</code>, y <strong>nadie toca en Fb</strong>.",
              "Ahora la página mira <strong>el tono al que llegas</strong>, no del que sales: en <code>E</code> salen <code>C#m</code>, <code>F#m7</code>, <code>G#m7</code>, que es como se leen. Vale para las 75 canciones y para las 12 tonalidades."
            ],
            "tabla": {
              "cabecera": [
                "De F a E",
                "Decía",
                "Ahora dice"
              ],
              "filas": [
                [
                  "el segundo acorde",
                  "Dbm",
                  "C#m"
                ],
                [
                  "el tercero",
                  "Gbm7",
                  "F#m7"
                ],
                [
                  "el del bajo",
                  "Ab/C",
                  "G#/C"
                ]
              ],
              "comparativa": true
            }
          }
        ]
      },
      {
        "titulo": "Si tocas trompeta",
        "resumen": "La página te da la canción en TU tono, para que no tengas que transportar de cabeza.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Elige «Trompeta» y ves la canción en tu tono.",
            "detalle": [
              "En la barra de arriba, a pantalla completa, hay <strong>Tu instrumento: Como suena · Trompeta</strong>. Lo eliges una vez y se queda guardado en tu aparato.",
              "La trompeta <strong>suena un tono más grave de lo que lee</strong>. Así que si la canción va en <code>D</code> y tú tocas tu <code>D</code>, suena <code>C</code> — un tono por debajo del resto. Para que suene <code>D</code> tienes que leer <code>E</code>.",
              "Ahora <strong>esa cuenta la hace la página</strong>: eliges Trompeta y ya ves <code>E</code>, con todos los acordes cambiados. No transportas nada.",
              "Arriba salen <strong>los dos tonos</strong>: el que suena y el que tú lees. Así, cuando alguien diga «vamos en D», sabes que tú vas en E y nadie discute."
            ],
            "tabla": {
              "cabecera": [
                "La canción va en",
                "Tú lees",
                "Cuántas hay"
              ],
              "filas": [
                [
                  "D",
                  "E",
                  "14"
                ],
                [
                  "F",
                  "G",
                  "10"
                ],
                [
                  "E",
                  "F#",
                  "9"
                ],
                [
                  "C",
                  "D",
                  "7"
                ]
              ]
            }
          },
          {
            "titulo": "Sirve también para clarinete y saxo tenor.",
            "detalle": [
              "Son instrumentos <em>en Bb</em> igual que la trompeta, así que necesitan exactamente lo mismo."
            ]
          }
        ]
      },
      {
        "titulo": "Por dentro",
        "resumen": "No se ve al abrir la página, pero es lo que hace que no te sirva una versión vieja y que abrir un PDF no sea un riesgo.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "La página podía quedarse con una copia vieja.",
            "detalle": [
              "El almacén que guarda la página para que cargue rápido <strong>no se limpiaba nunca</strong>. Si un día te fallaba la conexión, podía servirte una copia de hace meses. Ahora se renueva en cada actualización."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Abrir un PDF podía ser un riesgo.",
            "detalle": [
              "El lector de PDF de la página tenía un fallo conocido: un archivo preparado a mala fe podía ejecutar código al abrirlo. Actualizado, junto con el motor de la página."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "El enlace «Regístrate» del inicio de sesión daba error.",
            "detalle": [
              "Llevaba a una página que no existe. Se quitó: <strong>las cuentas las crea quien administra</strong>, no hay registro abierto."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "21 de agosto de 2026",
    "iso": "2026-08-21",
    "entrada": "El día de los <strong>diagramas de acordes</strong>: tocas un acorde y ves cómo se hace. Y unos cuantos arreglos que salieron de probar la página como la ve un músico.",
    "secciones": [
      {
        "titulo": "Al leer los acordes",
        "resumen": "Tocas un acorde y se abre cómo se hace en piano, bajo o guitarra — el que tú elijas.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Toca cualquier acorde y ves cómo se toca.",
            "detalle": [
              "Con el dedo en el teléfono o con el ratón en el computador. Funciona en la vista normal y a pantalla completa.",
              "Arriba del recuadro eliges <strong>Piano</strong>, <strong>Bajo</strong> o <strong>Guitarra</strong>, y <strong>se ve el que elijas</strong>. En el piano se marcan las teclas; en el bajo, el mástil, con la nota del bajista señalada.",
              "Están <strong>los 1.894 acordes</strong> de las partituras, incluidos los raros."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Y ahora también está la GUITARRA.",
            "detalle": [
              "En su pestaña sale el mástil: <strong>×</strong> es cuerda que no se toca, <strong>○</strong> es al aire, el punto es dónde pisar, y la barra es la cejilla. Debajo dice en qué traste va y en qué cuerda cae la fundamental.",
              "Se saben tocar <strong>1.892 de los 1.894 acordes</strong>. Los dos que faltan son raros de verdad, y <strong>a propósito no se dibuja nada</strong> en vez de inventar una postura: más vale no enseñar nada que enseñar algo que no suena."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "La página se acuerda de tu instrumento.",
            "detalle": [
              "Eliges <strong>Piano</strong>, <strong>Bajo</strong> o <strong>Guitarra</strong> una vez y ya se queda así: a partir de ahí tocas un acorde y ves <strong>directamente el tuyo</strong>, sin volver a elegir. Puedes mirar los otros cuando quieras, con un toque.",
              "Se guarda <strong>en tu aparato</strong>, así que cada músico tiene el suyo. En el teléfono puedes tener la guitarra y en el computador el piano, si te sirve así."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "El recuadro del acorde se metía debajo de la barra de abajo.",
            "detalle": [
              "Al tocar un acorde de la parte de abajo de la canción, el recuadro tapaba la barra de secciones y los botones de tamaño y de claro/oscuro — y ahí ya no se podía hacer nada. Ahora <strong>nunca baja de esa barra</strong>."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "A pantalla completa no salían los diagramas.",
            "detalle": [
              "Tocabas el acorde y no aparecía nada — justo en la pantalla que se usa tocando. Ya sale igual que en la vista normal."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Las notas del acorde estaban mal escritas.",
            "detalle": [
              "Un <code>Bb</code> decía tener las notas <code>A#</code>, <code>D</code>, <code>F</code>. Es la misma tecla, pero no es como se escribe. Pasaba con todo lo que llevara bemol."
            ],
            "tabla": {
              "cabecera": [
                "Acorde",
                "Decía",
                "Ahora dice"
              ],
              "filas": [
                [
                  "Bb",
                  "A# · D · F",
                  "Bb · D · F"
                ],
                [
                  "Gm",
                  "G · A# · D",
                  "G · Bb · D"
                ],
                [
                  "Cm7",
                  "C · D# · G · A#",
                  "C · Eb · G · Bb"
                ]
              ],
              "comparativa": true
            }
          }
        ]
      },
      {
        "titulo": "Al buscar una canción",
        "resumen": "Las tarjetas ocupan menos y caben más de un vistazo.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Las tarjetas ocupan menos y caben más de un vistazo.",
            "detalle": [
              "Sobraba hueco dentro de cada una: fuera la fila que ponía «Canción» en todas y el botón de «Ver canción», que repetía lo que ya hace tocar la tarjeta. Cada una pasó de unos <strong>185 a unos 110 píxeles</strong> de alto, <strong>sin quitar información</strong>."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "Al salir de pantalla completa volvías a la canción de antes.",
            "detalle": [
              "Si entrabas por una canción, pasabas dos o tres y cerrabas, la página te devolvía a <strong>la primera</strong> — y se perdía por dónde ibas, que en mitad de un culto es lo peor que puede pasar.",
              "Ahora sales <strong>en la canción que estabas viendo</strong>."
            ]
          }
        ]
      },
      {
        "titulo": "En el culto",
        "resumen": "Entrando por un culto, las flechas recorren su repertorio y no las 75 canciones.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Desde un culto, «la siguiente» era del catálogo entero.",
            "detalle": [
              "Abrías el culto, entrabas en una canción y las flechas te paseaban por las <strong>75 canciones</strong> de la página en vez de por las del repertorio. En mitad de un servicio, eso es lo contrario de lo que hace falta.",
              "Ahora, al entrar desde un culto, <strong>lo que se recorre es el repertorio de ese culto</strong> — en su orden — y el botón de volver te devuelve <strong>al culto</strong>, no al listado de canciones. Vale igual a pantalla completa."
            ]
          }
        ]
      }
    ]
  },
  {
    "fecha": "20 de agosto de 2026",
    "iso": "2026-08-20",
    "entrada": "El día en que se retomó la página después de dos meses parada. Casi todo son <strong>cosas que estaban mal y ya no lo están</strong>: figuras que se leían con el doble de duración, ligaduras que no se dibujaban, y el tono de arriba diciendo otra cosa que los acordes.",
    "secciones": [
      {
        "titulo": "Al leer los acordes",
        "resumen": "Las figuras, las ligaduras y el tono de arriba: lo que se leía mal, ya se lee bien.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "La negra con puntillo se leía como una blanca con puntillo.",
            "detalle": [
              "Se dibujaba con la cabeza hueca, y hueca con puntillo <em>es</em> una blanca con puntillo. Quien la leyera le daba el doble de duración."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "La corchea con puntillo salía sin su corchete."
          },
          {
            "tipo": "arreglado",
            "titulo": "Las ligaduras, en tres cosas distintas.",
            "detalle": [
              "El arco <strong>se quedaba corto</strong> cuando los dos acordes no medían lo mismo. Cuando la ligadura <strong>pasaba a la línea siguiente</strong> —al otro lado de la barra de compás— no se dibujaba nada. Y en <em>Si Dios Dice Que Si</em> se cortaba en el guion en vez de llegar hasta el acorde."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Una ligadura puede abarcar varios acordes.",
            "detalle": [
              "Sale un solo arco largo del primero al último, pasando por encima de los del medio."
            ]
          },
          {
            "tipo": "arreglado",
            "titulo": "El tono que sale arriba, en pantalla completa.",
            "detalle": [
              "Una canción en <code>Bm</code> mostraba <code>B</code>, y son dos tonalidades distintas: afectaba a <strong>17 de las 75</strong> canciones. Y una en <code>Bb</code> mostraba <code>A#</code>: otras <strong>4</strong>."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "El disminuido se dibuja con su símbolo.",
            "detalle": [
              "Se ve <code>°</code> y <code>°7</code>. Se sigue escribiendo <code>dim</code>, como siempre."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "El staccato y las duraciones sueltas.",
            "detalle": [
              "El staccato sale con su puntito, y se puede poner una duración sin acorde debajo, para cuando lo que importa es la figura."
            ]
          }
        ]
      },
      {
        "titulo": "Al buscar una canción",
        "resumen": "Ya salen las 75 —antes se quedaban en 50— y se pasa de una a otra sin volver al listado.",
        "cambios": [
          {
            "tipo": "arreglado",
            "titulo": "Ya salen todas.",
            "detalle": [
              "La lista se cortaba en <strong>50</strong> y hay muchas más. Faltaban unas veinte, y nada lo avisaba."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Cada canción muestra todas sus categorías.",
            "detalle": [
              "Antes solo se veía una aunque tuviera dos — <em>Amigo De Dios</em> es Ofrenda <strong>y</strong> Alabanzas. Son <strong>13</strong> canciones así."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Botón «Pantalla completa» en cada canción.",
            "detalle": [
              "El mismo visor que se usa en los cultos: columnas, tamaño automático y subir o bajar el tono al vuelo."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Pasar a la siguiente sin volver al listado.",
            "detalle": [
              "Con los botones <strong>‹ ›</strong> o con las flechas <strong>← →</strong> del teclado, en la vista normal y a pantalla completa. Y respeta el filtro: si estás mirando <em>Alabanzas</em>, pasas a la siguiente de Alabanzas."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Las teclas + y − cambian el tamaño de la letra.",
            "detalle": [
              "En el computador, sin tener que buscar el botón. En el teléfono siguen estando los botones de siempre, arriba."
            ]
          }
        ]
      },
      {
        "titulo": "En el culto",
        "resumen": "Repetir una canción las veces que haga falta, el enlace para quien no tiene cuenta, y avisar al grupo por WhatsApp.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "Una canción puede ir varias veces en el mismo culto.",
            "detalle": [
              "Las que hagan falta, y <strong>cada vez con su propio tono y su propia nota</strong>. Antes la página lo impedía sin decir por qué."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "El enlace del culto sabe quién lo abre.",
            "detalle": [
              "Es el mismo enlace para todos. Si <strong>no tienes cuenta</strong>, ves el repertorio como siempre. Si <strong>tienes cuenta</strong>, ves además un botón para abrir el culto completo y puedes entrar en cada canción — antes te quedabas en la lista sin poder pasar."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Sin cuenta también se puede elegir claro u oscuro y el tamaño de la letra."
          },
          {
            "tipo": "nuevo",
            "titulo": "Aviso por WhatsApp cuando el repertorio está listo.",
            "detalle": [
              "Con el enlace del culto dentro, para abrirlo directo desde el mensaje."
            ]
          }
        ]
      },
      {
        "titulo": "El PDF del culto",
        "resumen": "Antes bajaba solo la lista de títulos. Ahora se lleva las canciones enteras, con sus acordes, una por hoja.",
        "cambios": [
          {
            "titulo": "Antes bajaba solo la lista de canciones. Ahora se lleva el culto entero.",
            "detalle": [
              "Título, autor y tono era todo lo que traía."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Cada canción en su hoja, con todos sus acordes y su estructura.",
            "detalle": [
              "Y <strong>en el tono en el que se va a tocar</strong>, no en el original."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Claro u oscuro, horizontal o vertical.",
            "detalle": [
              "<strong>Claro u oscuro:</strong> el oscuro se lee mejor en pantalla, en cualquier aparato; el claro es el que sirve si hay que sacarlo en papel.",
              "<strong>Horizontal o vertical:</strong> la horizontal es la que cabe mejor y la que sale sola desde el computador. La vertical está para el teléfono, que siempre guarda así.",
              "<strong>Lo que elijas se recuerda</strong> para la próxima vez. Y se puede bajar desde el computador o desde el teléfono, con cuenta o con el enlace del culto sin tenerla."
            ]
          }
        ]
      },
      {
        "titulo": "En el teléfono y en el computador",
        "resumen": "El tamaño de letra se queda guardado, hay dos maneras de leer las columnas, y el logo de la iglesia sale en la pestaña.",
        "cambios": [
          {
            "tipo": "nuevo",
            "titulo": "El tamaño de letra se queda guardado, canción por canción.",
            "detalle": [
              "Y es <strong>tuyo</strong>: lo que tú ajustes no le cambia el tamaño a ningún otro músico.",
              "Funciona en <strong>el teléfono, la tablet y el computador</strong>, y en cada uno guarda el tamaño que le convenga a esa pantalla — lo que se lee bien en un computador se queda pequeño en el móvil."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "Dos maneras de leer las columnas.",
            "detalle": [
              "<strong>Por filas</strong> —izquierda, derecha, y luego abajo— que es como se venía haciendo; o <strong>por columnas</strong>, la primera entera de arriba abajo y después la siguiente. Según cómo esté escrita la canción, una de las dos se lee bastante mejor.",
              "Está en la barra de arriba de la pantalla completa, al lado del botón de las columnas, <strong>lo mismo en el teléfono que en el computador</strong>.",
              "Lo pidió uno de ustedes."
            ]
          },
          {
            "tipo": "nuevo",
            "titulo": "El logotipo de la iglesia, en los dos sitios.",
            "detalle": [
              "En la <strong>pestaña del navegador</strong> —donde antes salía el mundito gris de siempre— y en el <strong>icono de la aplicación</strong> si te la instalas."
            ]
          }
        ]
      }
    ],
    "nota": "Todo lo de aquí vale igual en el <strong>teléfono</strong>, en la <strong>tablet</strong> y en el <strong>computador</strong>. Donde algo cambie según el aparato, se dice."
  }
];
