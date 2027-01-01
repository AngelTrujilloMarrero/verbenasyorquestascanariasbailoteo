# Verbenas y Orquestas Canarias Bailoteo

Lista semanal de verbenas de las siete islas Canarias: fecha, lugar, hora y artista u orquesta, con enlace a la fuente original. Tenerife tiene el seguimiento completo; las otras seis islas se siguen con un ritmo más ligero a partir de los programas de sus ayuntamientos y de las formaciones que tocan en sus verbenas.

Web: https://AngelTrujilloMarrero.github.io/verbenasyorquestascanariasbailoteo/

Réplica de la antigua web [DeBelingoConAngel](https://github.com/AngelTrujilloMarrero/DeBelingoConAngel) (React + Vite), rehecha en Astro: portada con la lista, Estadísticas, Formaciones, Carnaval, Bio y redes, Método y fuentes, Privacidad y Términos. El proyecto se llama así desde diciembre de 2026, nombre que se recuperó del que ya se usaba en redes en 2014; antes se llamó «De Belingo con Ángel».

## Cómo funciona

Cada semana se revisan las publicaciones de comisiones de fiestas, grupos y orquestas, ayuntamientos y agregadores de cada isla, y el viernes por la tarde se contrastan con la lista de Sili García, que publica en modo texto. El sábado se repasan solo los cambios y cancelaciones. Las verbenas del fin de semana se confirman además el viernes a las 15:00 y el sábado a las 16:00 con la formación, el ayuntamiento y la comisión de fiestas.

Las revisiones semanales («intocables») caen entre el miércoles y el viernes antes de Sili (19:30), con pausas de al menos 30 minutos antes y 1 hora después de cada barrido. El domingo, el lunes y el martes se usan como refuerzo: si un refuerzo falla, el núcleo de miércoles a viernes sigue intacto.

El detalle completo, con el calendario de las siete islas, las reglas y el listado de fuentes, está en la página [Método y fuentes](https://AngelTrujilloMarrero.github.io/verbenasyorquestascanariasbailoteo/metodo/). Esa página está oculta del menú desde el 12 de diciembre de 2026 (petición de Ángel), pero sigue existiendo en `/metodo/`; por eso su contenido completo se reproduce también aquí.

## Método y fuentes

### Cómo se hace la lista

No hay una única fuente: las verbenas se anuncian en texto, en carteles, en programas en PDF y en enlaces externos. Cada semana se recopilan, se unifican en una misma ficha y se contrastan antes de publicarlas. La lista cubre las 7 islas canarias: Tenerife con el seguimiento completo, y Gran Canaria, Fuerteventura, Lanzarote, La Palma, La Gomera y El Hierro con un seguimiento más ligero, a partir de los programas de sus ayuntamientos y de las formaciones que tocan en sus verbenas.

### Calendario semanal (Tenerife)

Las revisiones semanales («intocables») caen entre el miércoles y el viernes antes de Sili (19:30). El domingo, el lunes y el martes se usan como refuerzo: si un refuerzo falla, el núcleo de miércoles a viernes sigue intacto.

| Día | Hora | Qué se revisa |
| --- | --- | --- |
| Domingo | 11:00 | Refuerzo: repaso del finde en curso, cambios de última hora |
| Domingo | 18:00 | Refuerzo: avance de la semana que viene |
| Lunes | 11:00 | Refuerzo: repaso del fin de semana (Sili, Verbenas Canarias y agregadores) |
| Lunes | 18:00 | Refuerzo: caza de verbenas dudosas, incluidos los «me gusta» de Facebook e Instagram |
| Martes | 11:00 | Refuerzo: segunda vuelta a los 31 ayuntamientos (webs y PDFs) |
| Martes | 18:00 | Refuerzo: sincronización entre base local, Firebase y JSON de la web, y limpieza de cuentas inactivas |
| Miércoles | 10:00 | Instagram: bandas, artistas, cultura y carnaval (36 cuentas) |
| Miércoles | 11:00 | Facebook sin clasificar, lote domingo: asociaciones y resto (24 cuentas) |
| Miércoles | 17:00 | Instagram: comisiones de fiestas (22 cuentas) |
| Miércoles | 18:00 | Facebook: las 31 comisiones de fiestas y Verbenas Canarias; agregadores lagenda.org y CanariasFiestas |
| Jueves | 10:00 | Facebook sin clasificar, lote lunes: bandas y artistas (24 cuentas) |
| Jueves | 11:00 | Facebook sin clasificar, lote martes: productoras, medios y cultura (25 cuentas) |
| Jueves | 17:00 | Instagram: orquestas y grupos musicales (34 cuentas) |
| Jueves | 18:00 | Facebook: los 24 grupos musicales y las 29 orquestas |
| Viernes | 10:00 | Instagram: ayuntamientos (7 cuentas) |
| Viernes | 11:00 | Facebook: los ayuntamientos de Tenerife (24 de 31 municipios); cada uno se lee desde su agenda o sección de fiestas, y Santa Cruz desde su portal fiestasdesantacruz.com |
| Viernes | 15:00 | Comprobación de última hora del fin de semana: se confirma con las formaciones, el ayuntamiento y la comisión de fiestas que las verbenas del finde siguen en pie (cancelaciones por meteorología, defunción o cualquier otra causa) |
| Viernes | 19:30 | Contraste con la lista de Sili García (publicación y comentarios) y con la tabla viva de Tenerife Se Vive; lista final unificada |
| Sábado | 11:00 | Repaso rápido: solo cambios, cancelaciones y publicaciones tardías |
| Sábado | 16:00 | Comprobación de última hora del resto del fin de semana (sábado tarde y domingo), igual que la del viernes a las 15:00 |
| Sábado | 19:00 | Revisión de Sili García y sus comentarios |

### Las demás islas

Cada una de las otras seis islas tiene dos barridos por semana, en horas que no coinciden con los de Tenerife. El seguimiento es menos estricto que en Tenerife: no hay contraste con Sili ni comprobación de última hora del fin de semana. La caché de 7 días hace que el segundo barrido solo lea lo nuevo desde el primero.

| Día | Hora | Qué se revisa |
| --- | --- | --- |
| Domingo | 13:00 | La Gomera: sus 6 ayuntamientos, GomeraVerde y gomeranoticias.com |
| Lunes | 13:00 | Gran Canaria: sus 21 ayuntamientos y su categoría de CanariasFiestas |
| Martes | 13:00 | Fuerteventura: sus 6 ayuntamientos y su categoría de CanariasFiestas |
| Martes | 15:00 | Lanzarote: sus 7 ayuntamientos y el agregador VERBENAS LANZAROTE x TU EVENTO |
| Miércoles | 13:00 | El Hierro: sus 3 ayuntamientos, el Diario El Hierro y su categoría de CanariasFiestas |
| Jueves | 12:00 | Gran Canaria (2º barrido, con CanariasFiestas) |
| Jueves | 13:00 | La Palma: sus 14 ayuntamientos, la agenda de Verbenas de La Palma y @verbenaspopulareslp |
| Jueves | 14:00 | La Palma (2º barrido) |
| Jueves | 16:00 | Fuerteventura (2º barrido, con CanariasFiestas) |
| Viernes | 12:00 | Lanzarote (2º barrido) |
| Viernes | 14:00 | La Gomera (2º barrido) |
| Viernes | 16:00 | El Hierro (2º barrido, con el Diario El Hierro y CanariasFiestas) |

### Qué se recoge de cada verbena

- Fecha y hora
- Lugar y municipio
- Isla
- Artista u orquesta
- Enlace a la publicación original
- Formato de origen: texto, foto/cartel, PDF o enlace externo

### Cómo se unifican los formatos

- **Texto:** se lee directamente, como la lista de Sili García.
- **Foto o cartel:** se lee el texto de la imagen.
- **PDF del programa:** se extrae el texto y se buscan solo las verbenas.
- **Enlace externo:** se abre la página o el documento y se extrae lo mismo.
- **Vídeo:** se usan el título, la descripción y, si los tiene, los subtítulos. Es el formato menos fiable y se marca como dudoso.

### Reglas

- Sin duplicados: misma fecha, lugar y artista se publica una sola vez (en la base local, `UNIQUE(fecha, lugar, artista, fuente_url)`; en Firebase, clave determinista de fecha, lugar y artista normalizados, de modo que un duplicado sobrescribe la misma entrada).
- Si algo no se lee bien, se marca como dudoso en vez de inventarlo.
- Las cuentas sin actividad o fuera de la fecha de su fiesta quedan dormidas hasta la próxima temporada.
- Verifica siempre la hora y el lugar en la fuente original antes de salir.
- Las cuentas de Facebook se leen de una en una, con 60 segundos de pausa entre cuenta y cuenta, nunca en paralelo. Instagram se lee en lotes de 10, con 60 segundos entre lotes.
- Cada publicación revisada se anota durante 7 días: si ya se revisó en los últimos 7 días, se salta.
- Los artistas usan siempre su nombre canónico (por ejemplo «Tropin», no «Orquesta Tropin»). El cartel se parte por comas y por «y»; si el artista no existe, se crea con un nombre simplificado (sin Orquesta/Grupo) y se añade a `data/formaciones.json` con `c2024` y `c2025` a 0.
- Cada verbena lleva su isla; en la web, la isla seleccionada por defecto es Tenerife, y en la vista de «Todas las islas» cada tarjeta muestra su isla.
- En las demás islas el seguimiento es menos estricto: sin contraste con Sili y sin comprobación de última hora; se guarda lo que publican los ayuntamientos y las formaciones.
- Los lunes por la tarde se revisan los «me gusta» de Facebook e Instagram (registros de actividad), por si hay alguna verbena pillada a mano.
- Cada barrido actualiza a la vez la base local, Firebase y el JSON de la web, en ese orden.
- **Plan D (navegador):** siempre disponible. Si una lectura falla por el conector (Facebook 403, Instagram 429, web o PDF que no carga), se lee con el navegador usando la sesión de Ángel; si el navegador tampoco puede, se anota como pendiente y se sigue con el resto. Si Facebook bloquea, se vuelve a leer una cuenta cada vez.

### Fuentes

La lista se construye a partir de 224 cuentas seguidas en Facebook y 99 cuentas relevantes en Instagram, clasificadas por tipo. Solo se muestra el nombre, el tipo y el municipio: sin datos personales. Estos recuentos son de Tenerife; las demás islas se siguen desde sus 57 ayuntamientos y sus agregadores, sin una lista fija de cuentas como la de Tenerife.

La fuente principal de cada viernes es Sili García (`sili.garcia`), que publica la lista del fin de semana en modo texto. También se revisan los comentarios de su publicación, por si aparece una verbena nueva o avisan de una cancelación o cambio. El lunes por la tarde se revisan sus «me gusta» de Facebook e Instagram.

#### Facebook, por tipo

- **Otro / sin clasificar:** 72
- **Fiestas (página):** 36
- **Comisión de fiestas:** 31
- **Orquesta:** 29
- **Ayuntamiento:** 25
- **Grupo musical:** 24
- **Carnaval:** 4
- **Fuente principal:** 1
- **Banda:** 1
- **Cantante:** 1

#### Facebook — cuentas (224)

| Nombre | Tipo | Municipio |
| --- | --- | --- |
| Ayuntamiento Buenavista del Norte | Ayuntamiento | Buenavista del Norte |
| Ayuntamiento de Arona | Ayuntamiento | Arona |
| Ayuntamiento de Candelaria | Ayuntamiento | Candelaria |
| Ayuntamiento de El Rosario | Ayuntamiento | El Rosario |
| Ayuntamiento de Granadilla de Abona | Ayuntamiento | Granadilla de Abona |
| Ayuntamiento de Guía de Isora | Ayuntamiento | Guía de Isora |
| Ayuntamiento de Güímar - Tenerife | Ayuntamiento | Güímar |
| Ayuntamiento de La Matanza de Acentejo | Ayuntamiento | La Matanza de Acentejo |
| Ayuntamiento de La Victoria de Acentejo | Ayuntamiento | La Victoria de Acentejo |
| Ayuntamiento de Los Realejos | Ayuntamiento | Los Realejos |
| Ayuntamiento de Puerto de la Cruz | Ayuntamiento | Puerto de la Cruz |
| Ayuntamiento de Tegueste | Ayuntamiento | Tegueste |
| Ayuntamiento de Vilaflor de Chasna | Ayuntamiento | Vilaflor de Chasna |
| Ayuntamiento de Villa de Arico | Ayuntamiento | Arico |
| Ayuntamiento Garachico | Ayuntamiento | Garachico |
| Ayuntamiento La Laguna | Ayuntamiento | La Laguna |
| Ayuntamiento San Miguel de Abona | Ayuntamiento | San Miguel de Abona |
| Ayuntamiento Santa Úrsula | Ayuntamiento | Santa Úrsula |
| Ayuntamiento Santiago del Teide | Ayuntamiento | Santiago del Teide |
| Ayuntamiento Villa de Los Silos | Ayuntamiento | Los Silos |
| Concejalía de Cultura y Fiestas del Ayuntamiento de Granadilla de Abona | Ayuntamiento | Granadilla de Abona |
| Excmo Ayuntamiento de Icod de los Vinos | Ayuntamiento | Icod de los Vinos |
| Ilustre Ayuntamiento de Fasnia | Ayuntamiento | Fasnia |
| Ilustre Ayuntamiento de La Guancha | Ayuntamiento | La Guancha |
| Prensa Ayuntamiento La Orotava | Ayuntamiento | La Orotava |
| Banda Loca | Banda | — |
| Carnaval de Las Palmas de Gran Canaria | Carnaval | — |
| Carnaval de Santa Cruz de Tenerife | Carnaval | Santa Cruz de Tenerife |
| Carnaval Internacional de Puerto de la Cruz | Carnaval | Puerto de la Cruz |
| Mundocarnavaltenerife | Carnaval | — |
| Comisión De Fiesta San Luis Gonzaga | Comisión de fiestas | — |
| Comisión de fiestas  de Armeñime 2027 | Comisión de fiestas | — |
| Comisión de Fiestas 2027.  Icod el Alto | Comisión de fiestas | — |
| Comisión de Fiestas Agua Dulce 2026 | Comisión de fiestas | — |
| Comisión de Fiestas Casas de la Cumbre | Comisión de fiestas | — |
| Comisión de Fiestas de La Santa Cruz de Ofra-LasMantecas | Comisión de fiestas | — |
| Comisión de Fiestas El Palmar - Buenavista del Norte | Comisión de fiestas | Buenavista del Norte |
| Comisión de Fiestas en Honor a San Antonio de Pauda, El Pinalete 2024-2025 | Comisión de fiestas | — |
| Comisión De Fiestas En Honor a San José - El Escobonal | Comisión de fiestas | — |
| Comisión de Fiestas La Cisnera 2026 | Comisión de fiestas | — |
| Comisión de fiestas La Piedad | Comisión de fiestas | — |
| Comisión de fiestas Las Maretas 2026 | Comisión de fiestas | — |
| Comisión de Fiestas Mesa del Mar | Comisión de fiestas | — |
| Comisión de Fiestas Ntra Sra de Begoña, Almáciga | Comisión de fiestas | — |
| Comisión de Fiestas Ntra. Sra. de Las Mercedes 2027 - La Cruz Santa | Comisión de fiestas | — |
| Comisión de Fiestas Palo Blanco 2025 | Comisión de fiestas | — |
| Comisión de Fiestas Playa San Juan 2027 | Comisión de fiestas | — |
| Comisión de fiestas San Antonio de Padua - La Medida y Pájara | Comisión de fiestas | — |
| Comisión de Fiestas San Bartolomé de Geneto | Comisión de fiestas | — |
| Comisión de Fiestas San Francisco Javier de Güímar Volcan de Abajo | Comisión de fiestas | Güímar |
| Comisión De Fiestas San Matías | Comisión de fiestas | — |
| Comisión de Fiestas San Miguel de Geneto 2026 | Comisión de fiestas | — |
| Comisión de Fiestas Santa Ana 2026 Tamaimo | Comisión de fiestas | — |
| Comisión de Fiestas Santas Cruces de Ravelo | Comisión de fiestas | — |
| Comisión de fiestas Tagoro-Tacoronte | Comisión de fiestas | Tacoronte |
| Comisión de fiestas Tejina 2026 | Comisión de fiestas | — |
| Comisión de Fiestas Tigaiga | Comisión de fiestas | — |
| Comisión de Fiestas Valleseco | Comisión de fiestas | — |
| Comisión de fiestas Virgen del Carmen 2025/26 Playa de San Marcos | Comisión de fiestas | — |
| Comisión fiestas San Fermín 2027 Hoya Ana Díaz | Comisión de fiestas | — |
| Comisión San Pedro El Calvario | Comisión de fiestas | — |
| Arona Fiestas | Fiestas (página) | Arona |
| Asociación de Fiestas La Santa Cruz- La Cruz Santa | Fiestas (página) | — |
| Concejalía de Fiestas Los Realejos | Fiestas (página) | Los Realejos |
| Fiesta del Son | Fiestas (página) | — |
| Fiesta Las Eras | Fiestas (página) | — |
| Fiesta San Andrés | Fiestas (página) | — |
| Fiesta San Jose Manzanillas - Silos | Fiestas (página) | — |
| Fiestas Agosto La Victoria | Fiestas (página) | — |
| Fiestas Alcalá 2027 | Fiestas (página) | — |
| Fiestas Cueva del Polvo 2025 | Fiestas (página) | — |
| Fiestas De Bajamar | Fiestas (página) | — |
| Fiestas de Chío San Antonio Abad | Fiestas (página) | — |
| Fiestas de El BATAN | Fiestas (página) | — |
| Fiestas de El Tablado | Fiestas (página) | — |
| Fiestas De La Cruz La Vera "Santa Ursula" | Fiestas (página) | — |
| Fiestas de La Zarza - Fasnia | Fiestas (página) | Fasnia |
| Fiestas de Las Aguas | Fiestas (página) | — |
| Fiestas de Las Cuevecitas | Fiestas (página) | — |
| Fiestas de Sabina Alta | Fiestas (página) | — |
| Fiestas de San José Obrero | Fiestas (página) | — |
| Fiestas de Teno Alto | Fiestas (página) | — |
| Fiestas de Valle Jiménez | Fiestas (página) | — |
| Fiestas Del Carmen Garachico | Fiestas (página) | Garachico |
| Fiestas del Puertito de Güimar | Fiestas (página) | — |
| Fiestas del Rosario, Tejina de Isora 2026 | Fiestas (página) | El Rosario |
| Fiestas Del Sobradillo 2027 | Fiestas (página) | — |
| Fiestas El Molledo 2026 | Fiestas (página) | — |
| Fiestas En Honor a La Cruz y Santa Marta | Fiestas (página) | — |
| Fiestas en Honor a San Mateo 2027 | Fiestas (página) | — |
| Fiestas Igueste de candelaria | Fiestas (página) | Candelaria |
| Fiestas Lomo de Mena | Fiestas (página) | — |
| Fiestas Orotava | Fiestas (página) | — |
| Fiestas Patronales de Fasnia | Fiestas (página) | Fasnia |
| Fiestas Puerto de la Cruz | Fiestas (página) | Puerto de la Cruz |
| Fiestas Puerto de Santiago 2027 | Fiestas (página) | — |
| Fiestas y Romería de San Roque | Fiestas (página) | — |
| Sili Garcia | Fuente principal | — |
| Acontra Grupo Musical | Grupo musical | — |
| Grupo Acontratiempo | Grupo musical | — |
| Grupo Acorde | Grupo musical | — |
| Grupo Armonía Latina | Grupo musical | — |
| Grupo Atenia | Grupo musical | — |
| Grupo Bomba | Grupo musical | — |
| Grupo generacion zero | Grupo musical | — |
| Grupo Guaydil | Grupo musical | — |
| Grupo Isleño | Grupo musical | — |
| Grupo Isleño | Grupo musical | — |
| Grupo La Calle | Grupo musical | — |
| Grupo La Formula | Grupo musical | — |
| Grupo Latin Sound | Grupo musical | — |
| Grupo LD | Grupo musical | — |
| Grupo Nueva Ilusion | Grupo musical | — |
| Grupo nueva latina | Grupo musical | — |
| Grupo OLKIS | Grupo musical | — |
| GRUPO PA TI | Grupo musical | — |
| Grupo Paraiso | Grupo musical | — |
| Grupo Relieve | Grupo musical | — |
| Grupo Son Sabor - Tenerife | Grupo musical | — |
| Grupo Swing Latino canarias | Grupo musical | — |
| Grupo Toke Latino | Grupo musical | — |
| Grupokimbara | Grupo musical | — |
| AH Orquesta Son Sin Limite | Orquesta | — |
| Argelio Rodríguez y Orquesta Casablanca | Orquesta | — |
| La Orquesta Sonora Olympia | Orquesta | — |
| La Orquesta Sonora Olympia. | Orquesta | — |
| Orquesta Acapulco | Orquesta | — |
| Orquesta Armonia Show | Orquesta | — |
| Orquesta Atlantic | Orquesta | — |
| Orquesta Columbia De Barranco Hondo | Orquesta | — |
| Orquesta Corinto Band | Orquesta | — |
| Orquesta Dinacord | Orquesta | — |
| Orquesta El Bembé | Orquesta | — |
| Orquesta El Combo Dominicano | Orquesta | — |
| Orquesta Generasión Tenerife | Orquesta | — |
| Orquesta Gomeray | Orquesta | — |
| Orquesta Guayaba | Orquesta | — |
| Orquesta La Sabrosa | Orquesta | — |
| Orquesta Maracaibo | Orquesta | — |
| Orquesta Maraury | Orquesta | — |
| ORQUESTA OROTAVA | Orquesta | — |
| Orquesta Revelación | Orquesta | — |
| Orquesta Tejina | Orquesta | — |
| Orquesta Tenerife | Orquesta | — |
| Orquesta Teymar | Orquesta | — |
| Orquesta The Boys Machine | Orquesta | — |
| Orquesta The Caracas Latin Brothers | Orquesta | — |
| Orquesta Tropin | Orquesta | — |
| OrquestaGuaracha | Orquesta | — |
| Orquestawamampy | Orquesta | — |
| Tímbara orquesta | Orquesta | — |
| 20minutos.es | Otro / sin clasificar | — |
| AAVV Princesa Iraya de San Bartolomé de Geneto | Otro / sin clasificar | — |
| Alan de Vera | Otro / sin clasificar | — |
| Alexis Gonzalez Rodriguez | Otro / sin clasificar | — |
| Arona Cultura | Otro / sin clasificar | Arona |
| Arturo Castillo | Otro / sin clasificar | — |
| Baile Piñata La Orotava | Otro / sin clasificar | La Orotava |
| Barrio de El Calvario. Santa Úrsula - Tenerife | Otro / sin clasificar | Santa Úrsula |
| Bienestar La Laguna | Otro / sin clasificar | La Laguna |
| Canarias Te Quiero | Otro / sin clasificar | — |
| Canarias Vive | Otro / sin clasificar | — |
| Canariasmusic | Otro / sin clasificar | — |
| Centro Socio Cultural Anaga  y AV Voz del Valle. Pueblo de Taganana. | Otro / sin clasificar | — |
| Cestos y Bollos de Icod de los Vinos | Otro / sin clasificar | Icod de los Vinos |
| Claudio David Gonzalez Hernandez | Otro / sin clasificar | — |
| Club de fans Pepe Benavente | Otro / sin clasificar | — |
| Cultura La Laguna | Otro / sin clasificar | La Laguna |
| Daidamartin | Otro / sin clasificar | — |
| David Perez | Cantante | — |
| Diario de Avisos | Otro / sin clasificar | — |
| Distrito Anaga de Santa Cruz | Otro / sin clasificar | — |
| Dorada Band | Otro / sin clasificar | — |
| Dúo Musical Sergio y Elías | Otro / sin clasificar | — |
| Edwin Rivera | Otro / sin clasificar | — |
| Efraín Mártin | Otro / sin clasificar | — |
| El Día - Tenerife | Otro / sin clasificar | — |
| Elicio Músico Animador | Otro / sin clasificar | — |
| Enrique Prieto Montesino | Otro / sin clasificar | — |
| Espectaculos Odetenerife SL | Otro / sin clasificar | — |
| Espectaculos Tenerife | Otro / sin clasificar | — |
| Eventalia Group | Otro / sin clasificar | — |
| Fonsi Rodríguez | Otro / sin clasificar | — |
| Gador Producciones y Eventos | Otro / sin clasificar | — |
| Gaspar Lorenzo | Otro / sin clasificar | — |
| Guillermo Melian Fernandez | Otro / sin clasificar | — |
| Iván Cacú Oficial | Otro / sin clasificar | — |
| JOHNNY MAQUINARIA | Otro / sin clasificar | — |
| Johnny Rafael Jimenez Lopez | Otro / sin clasificar | — |
| Jovensensacion Lg | Otro / sin clasificar | — |
| Juan Pedro Falcón | Otro / sin clasificar | — |
| Kiko Foronda Gomeray | Otro / sin clasificar | — |
| La Voz de La Jaca | Otro / sin clasificar | — |
| Los Jardineros - Tenerife | Otro / sin clasificar | — |
| Los Volcánicos | Otro / sin clasificar | — |
| Maikel Jimenez J | Otro / sin clasificar | — |
| Malibu band | Otro / sin clasificar | — |
| ManaVy Band | Otro / sin clasificar | — |
| Manny Manuel Live | Otro / sin clasificar | — |
| Maquinaria band | Otro / sin clasificar | — |
| Moise González | Otro / sin clasificar | — |
| Nueva Línea | Otro / sin clasificar | — |
| NUEVO KLAN | Otro / sin clasificar | — |
| Pasión Gomera | Otro / sin clasificar | — |
| Pedro Gregorio Luis Sacramento | Otro / sin clasificar | — |
| Pedro Rafael Reyes Méndez | Otro / sin clasificar | — |
| Rafael Flores El Morocho | Otro / sin clasificar | — |
| Rincón de Canarias - Igueste San Andrés | Otro / sin clasificar | — |
| Romen Rodriguez | Otro / sin clasificar | — |
| Rumberos Fm Tenerife | Otro / sin clasificar | — |
| Samady Band | Otro / sin clasificar | — |
| San Martín De Porres Los Realejos | Otro / sin clasificar | Los Realejos |
| Santi Junior SJr | Otro / sin clasificar | — |
| SAOCO | Otro / sin clasificar | — |
| Sensación Gomera | Otro / sin clasificar | — |
| Son Canarias | Otro / sin clasificar | — |
| Sonopluss Canarias S.L. | Otro / sin clasificar | — |
| Sonora Canarias Audiovisuales | Otro / sin clasificar | — |
| Suso Expósito | Otro / sin clasificar | — |
| Tejina.org | Otro / sin clasificar | — |
| Tenerife en Activo | Otro / sin clasificar | — |
| Verbenas Canarias | Otro / sin clasificar | — |
| Virginia Guantanamera | Otro / sin clasificar | — |
| Volcanes y Ciencia Hoy - Volcanoes and Science Today. | Otro / sin clasificar | — |

#### Instagram, por tipo

- **Comisión de fiestas:** 22
- **Orquesta:** 22
- **Cultura y fiestas:** 14
- **Banda:** 13
- **Grupo musical:** 12
- **Ayuntamiento:** 7
- **Artista / cantante:** 6
- **Carnaval:** 3

#### Instagram — cuentas (99)

| Cuenta | Nombre | Tipo |
| --- | --- | --- |
| [@l4sku4tro](https://www.instagram.com/l4sku4tro/) | L4S KU4TRO | Banda |
| [@maridlgm](https://www.instagram.com/maridlgm/) | Mari♡ | Carnaval |
| [@elcarmensanandres](https://www.instagram.com/elcarmensanandres/) | Fiestas del Carmen 2026 | Cultura y fiestas |
| [@son.canarias_](https://www.instagram.com/son.canarias_/) | Son Canarias | Banda |
| [@fiestasdetunez](https://www.instagram.com/fiestasdetunez/) | fiestas de tunez 2026 | Cultura y fiestas |
| [@fiestasiguestedecandelaria2026](https://www.instagram.com/fiestasiguestedecandelaria2026/) | Comisión de fiestas Igueste de Candelaria 2026 | Comisión de fiestas |
| [@comision_elrosario26vg](https://www.instagram.com/comision_elrosario26vg/) | Comisión Fiestas El Rosario 25 | Comisión de fiestas |
| [@aliipaher](https://www.instagram.com/aliipaher/) | Alicia | Banda |
| [@fiestaslaseras](https://www.instagram.com/fiestaslaseras/) | Comisión de Fiestas Las Eras | Cultura y fiestas |
| [@fiestascharcodelpino_2025](https://www.instagram.com/fiestascharcodelpino_2025/) | Comisión de Fiestas Charco del Pino 2025. | Comisión de fiestas |
| [@fiestas_caleta_de_arico_2026](https://www.instagram.com/fiestas_caleta_de_arico_2026/) | Comisión de fiestas, 2026 | Comisión de fiestas |
| [@comisiondefiestalacaleta2025](https://www.instagram.com/comisiondefiestalacaleta2025/) | Fiesta La Caleta | Comisión de fiestas |
| [@fiestaslomocolorado](https://www.instagram.com/fiestaslomocolorado/) | Fiestas Lomo Colorado🔜 | Cultura y fiestas |
| [@fiestasllanodelcamello](https://www.instagram.com/fiestasllanodelcamello/) | Fiestas Llano del Camello | Comisión de fiestas |
| [@orquestateymar](https://www.instagram.com/orquestateymar/) | Orquesta Teymar | Orquesta |
| [@ivancacuoficial](https://www.instagram.com/ivancacuoficial/) | Ivan Cacu | Artista / cantante |
| [@fiestasbarrancohondo](https://www.instagram.com/fiestasbarrancohondo/) | Comisión de Fiestas BH | Comisión de fiestas |
| [@ayuntamientodegarachico](https://www.instagram.com/ayuntamientodegarachico/) | Ayuntamiento de Garachico | Ayuntamiento |
| [@sonsabortf](https://www.instagram.com/sonsabortf/) | Grupo Son Sabor | Grupo musical |
| [@fiestasdeeltablado](https://www.instagram.com/fiestasdeeltablado/) | — | Comisión de fiestas |
| [@fiestasvallejimenez](https://www.instagram.com/fiestasvallejimenez/) | Fiestas Valle Jiménez | Cultura y fiestas |
| [@fiestas_valleseco.tnf](https://www.instagram.com/fiestas_valleseco.tnf/) | Comision de Fiestas de Valleseco 2024 | Comisión de fiestas |
| [@fiestas_malpais13](https://www.instagram.com/fiestas_malpais13/) | La Tribu de Malpaís!🪶🥳👏🏼✨ | Cultura y fiestas |
| [@fiestas.del.lomomena](https://www.instagram.com/fiestas.del.lomomena/) | Fiestas de la Santa Cruz 2026 🥳 Lomo de Mena, Güímar | Comisión de fiestas |
| [@fiestacuevadelpolvo](https://www.instagram.com/fiestacuevadelpolvo/) | Comisión de Cueva del Polvo 2026 | Comisión de fiestas |
| [@comisiondefiestasdelfronton](https://www.instagram.com/comisiondefiestasdelfronton/) | Fiesta Del Fronton | Comisión de fiestas |
| [@comisionfiestassguadalupe](https://www.instagram.com/comisionfiestassguadalupe/) | Comisión Fiestas Ntra. Sra. Guadalupe Toscal Longuera | Comisión de fiestas |
| [@ayuntamientopuerto](https://www.instagram.com/ayuntamientopuerto/) | 𝗣𝘂𝗲𝗿𝘁𝗼 𝗱𝗲 𝗹𝗮 𝗖𝗿𝘂𝘇 | Ayuntamiento |
| [@armonia_show_oficial](https://www.instagram.com/armonia_show_oficial/) | Armonía Show Oficial | Orquesta |
| [@icod_vinos](https://www.instagram.com/icod_vinos/) | Excmo. Ayuntamiento de Icod de los Vinos | Ayuntamiento |
| [@comisiondefiestaslasmaretas26](https://www.instagram.com/comisiondefiestaslasmaretas26/) | Comision Las Maretas 2026 | Comisión de fiestas |
| [@orquestatejina](https://www.instagram.com/orquestatejina/) | Orquesta Tejina | Orquesta |
| [@fiestasdelascuevecitas](https://www.instagram.com/fiestasdelascuevecitas/) | — | Cultura y fiestas |
| [@morochomusic](https://www.instagram.com/morochomusic/) | Rafael Flores El Morocho | Banda |
| [@lalagunaayto](https://www.instagram.com/lalagunaayto/) | Ayuntamiento de La Laguna | Ayuntamiento |
| [@atlantic_orquesta](https://www.instagram.com/atlantic_orquesta/) | Orquesta Atlantic | Orquesta |
| [@comision_fiestas_roquenegro_](https://www.instagram.com/comision_fiestas_roquenegro_/) | Comisión de fiestas Roque Negro | Comisión de fiestas |
| [@gmbgrupomanavy](https://www.instagram.com/gmbgrupomanavy/) | ManaVy Band | Grupo musical |
| [@fiestas.lamedida](https://www.instagram.com/fiestas.lamedida/) | Fiestas San Antonio de Padua - La Medida y Pájara 🌿 | Cultura y fiestas |
| [@comisionfiestaselmedano2026](https://www.instagram.com/comisionfiestaselmedano2026/) | Comisión de Fiestas El Médano 2026 | Comisión de fiestas |
| [@comisionfiestasvalletabares27](https://www.instagram.com/comisionfiestasvalletabares27/) | Comisión de fiestas Valle Tabares 2027 | Comisión de fiestas |
| [@fiestasiguestedecandelaria](https://www.instagram.com/fiestasiguestedecandelaria/) | Comisión de Fiestas de Igueste de Candelaria | Comisión de fiestas |
| [@amanecerlatinodelagomera](https://www.instagram.com/amanecerlatinodelagomera/) | Amanecer | Grupo musical |
| [@theboysmachine](https://www.instagram.com/theboysmachine/) | The Boys Machine | Banda |
| [@comisionsanroque26](https://www.instagram.com/comisionsanroque26/) | Comisión de fiestas San Roque 2026 | Comisión de fiestas |
| [@orquesta_dinacord](https://www.instagram.com/orquesta_dinacord/) | ORQUESTA DINACORD🎺🎵 | Orquesta |
| [@daida_martin](https://www.instagram.com/daida_martin/) | DAIDA MARTÍN | Banda |
| [@aytocandelaria](https://www.instagram.com/aytocandelaria/) | Ayuntamiento de Candelaria | Ayuntamiento |
| [@elcombodominicano](https://www.instagram.com/elcombodominicano/) | 𝗘𝗟 𝗖𝗢𝗠𝗕𝗢 𝗗𝗢𝗠𝗜𝗡𝗜𝗖𝗔𝗡𝗢 | Banda |
| [@arayaysusfiestas](https://www.instagram.com/arayaysusfiestas/) | ARAYA Y SUS FIESTAS | Grupo musical |
| [@grupoldtnf](https://www.instagram.com/grupoldtnf/) | Grupo LD | Grupo musical |
| [@orquestaguaracha](https://www.instagram.com/orquestaguaracha/) | Orquesta Guaracha | Orquesta |
| [@maquinariaband](https://www.instagram.com/maquinariaband/) | Orquesta Maquinaria Band | Orquesta |
| [@fiestaselescobonal](https://www.instagram.com/fiestaselescobonal/) | — | Cultura y fiestas |
| [@grupo_formula_latina](https://www.instagram.com/grupo_formula_latina/) | Lorenzo González | Grupo musical |
| [@fiestasdesantacruz](https://www.instagram.com/fiestasdesantacruz/) | Fiestas de Santa Cruz | Carnaval |
| [@fiestaslalaguna](https://www.instagram.com/fiestaslalaguna/) | Fiestas La Laguna | Ayuntamiento |
| [@grupopati](https://www.instagram.com/grupopati/) | Grupo Pa'Ti | Grupo musical |
| [@orquestagenerasionmusic](https://www.instagram.com/orquestagenerasionmusic/) | GeneraSionOrquesta | Orquesta |
| [@pasion_gomera](https://www.instagram.com/pasion_gomera/) | Pasion_gomera | Orquesta |
| [@gruporelieveoficial](https://www.instagram.com/gruporelieveoficial/) | Grupo Relieve Oficial | Grupo musical |
| [@grupo_swingnama](https://www.instagram.com/grupo_swingnama/) | Swing Na Ma / Cantante & Música para eventos | Orquesta |
| [@grupoprimeramarcha](https://www.instagram.com/grupoprimeramarcha/) | Primera Marcha | Banda |
| [@fiestasporisdeabona](https://www.instagram.com/fiestasporisdeabona/) | Fiestas Porís de Abona 2026 | Cultura y fiestas |
| [@sergiotejera.oficial](https://www.instagram.com/sergiotejera.oficial/) | Sergio Tejera | Orquesta |
| [@orquestamalibuband](https://www.instagram.com/orquestamalibuband/) | ORQUESTA  MALIBU  BAND | Orquesta |
| [@corintoband](https://www.instagram.com/corintoband/) | Orquesta Corinto Band | Orquesta |
| [@mekanica_by_tamarindos](https://www.instagram.com/mekanica_by_tamarindos/) | Orquesta La Mekánica by Tamarindos | Orquesta |
| [@orquesta_lasabrosa](https://www.instagram.com/orquesta_lasabrosa/) | Orquesta Sabrosa | Orquesta |
| [@orquestatropin](https://www.instagram.com/orquestatropin/) | 🎙Orquesta Tropin 🎶 | Orquesta |
| [@db_doradaband](https://www.instagram.com/db_doradaband/) | DORADA BAND | Orquesta |
| [@_latinsound](https://www.instagram.com/_latinsound/) | Jonathan Baute Aguiar | Grupo musical |
| [@grupo_atenia](https://www.instagram.com/grupo_atenia/) | Grupo Atenia | Grupo musical |
| [@gruposaoco_oficial](https://www.instagram.com/gruposaoco_oficial/) | ＧＲＵＰＯ ＳＡＯＣＯ ® | Orquesta |
| [@wamampy_orquesta](https://www.instagram.com/wamampy_orquesta/) | Wamampy | Orquesta |
| [@orquesta__revelacion](https://www.instagram.com/orquesta__revelacion/) | Orquesta Revelación | Orquesta |
| [@orquestaacapulco](https://www.instagram.com/orquestaacapulco/) | Orquesta Acapulco | Orquesta |
| [@comisiondefiestastaco](https://www.instagram.com/comisiondefiestastaco/) | Comisión de Fiestas de Taco | Comisión de fiestas |
| [@carnavaldetenerife](https://www.instagram.com/carnavaldetenerife/) | Carnaval Santa Cruz de Tenerife | Carnaval |
| [@villalaorotava](https://www.instagram.com/villalaorotava/) | Ayuntamiento La Orotava | Ayuntamiento |
| [@albarguezz_22](https://www.instagram.com/albarguezz_22/) | Albiii | Cultura y fiestas |
| [@laura_marreroo](https://www.instagram.com/laura_marreroo/) | Laura Maria Marrero Castilla | Artista / cantante |
| [@giselleramosdarias](https://www.instagram.com/giselleramosdarias/) | Giselle Ramos Darias | Banda |
| [@javiplasencia_dj](https://www.instagram.com/javiplasencia_dj/) | Javi Plasencia | Artista / cantante |
| [@laorquestasonoraolympia](https://www.instagram.com/laorquestasonoraolympia/) | Sonora Olympia | Orquesta |
| [@tonnytuntun](https://www.instagram.com/tonnytuntun/) | TonnyTunTun 🇵🇷 | Artista / cantante |
| [@fiestasdeelbatan](https://www.instagram.com/fiestasdeelbatan/) | FIESTAS DE EL BATÁN 🎉 | Cultura y fiestas |
| [@comisionfiestassanandres](https://www.instagram.com/comisionfiestassanandres/) | Comisión Fiestas San Andrés | Comisión de fiestas |
| [@josemartinda](https://www.instagram.com/josemartinda/) | josemartin | Artista / cantante |
| [@webtejina](https://www.instagram.com/webtejina/) | Tejina.org | Cultura y fiestas |
| [@fiestaselbatan](https://www.instagram.com/fiestaselbatan/) | Fiestas el Batán | Cultura y fiestas |
| [@fiestas_taganana](https://www.instagram.com/fiestas_taganana/) | Comisión de fiestas Taganana | Comisión de fiestas |
| [@nuevalineaoficial](https://www.instagram.com/nuevalineaoficial/) | Nueva Línea | Banda |
| [@davinia_fleitas](https://www.instagram.com/davinia_fleitas/) | Davinia Fleitas | Artista / cantante |
| [@valensantana_nk](https://www.instagram.com/valensantana_nk/) | Valen Santana NK | Banda |
| [@jacobonv92](https://www.instagram.com/jacobonv92/) | Jacobo Navarro Vera | Grupo musical |
| [@yonatica40](https://www.instagram.com/yonatica40/) | Jonathan Baute Aguiar | Banda |
| [@grupo_guaydil](https://www.instagram.com/grupo_guaydil/) | Grupo Guaydil | Grupo musical |
| [@romenbrito](https://www.instagram.com/romenbrito/) | Romen Rodriguez | Banda |

### Agregadores y webs oficiales

Además de Facebook e Instagram, la lista se completa con los agregadores públicos de cada isla y con las webs oficiales de los ayuntamientos: 31 en Tenerife y 57 en las demás islas.

- **lagenda.org** — [lagenda.org/programacion/planfinde](https://lagenda.org/programacion/planfinde): agenda del fin de semana con días, horas y lugares. Se revisa los miércoles.
- **CanariasFiestas** — [canariasfiestas.es/category/tenerife](https://www.canariasfiestas.es/category/tenerife/): programas completos de fiestas con antelación. Se revisa los miércoles.
- **Tenerife Se Vive** — [tenerifesevive.wordpress.com/verbenas-tenerife](https://tenerifesevive.wordpress.com/2026/09/08/verbenas-tenerife/): tabla viva de verbenas que cubre barrios sin fuente oficial. Se contrasta los viernes con la lista de Sili García.
- **Fiestas de Santa Cruz** — [fiestasdesantacruz.com](https://fiestasdesantacruz.com/noticias/): portal propio de fiestas del municipio.

#### Agregadores de las demás islas

- **CanariasFiestas — Gran Canaria** — [canariasfiestas.es/category/gran-canaria](https://www.canariasfiestas.es/category/gran-canaria/): programas completos de fiestas de los 21 municipios, con día y hora. Se revisa los lunes y los jueves.
- **CanariasFiestas — Fuerteventura** — [canariasfiestas.es/category/fuerteventura](https://canariasfiestas.es/category/fuerteventura/): programas completos de fiestas de los 6 municipios, con día y hora. Se revisa los martes y los jueves.
- **Verbenas de La Palma** — Facebook (~27.000 seguidores) e Instagram [@verbenas_lapalma](https://www.instagram.com/verbenas_lapalma/): agenda musical semanal de La Palma. Se revisa los jueves.
- **Eventos Culturales de La Palma** — Instagram [@verbenaspopulareslp](https://www.instagram.com/verbenaspopulareslp/): eventos culturales y festivos de La Palma. Se revisa los jueves.
- **VERBENAS LANZAROTE x TU EVENTO** — Instagram [@verbenaslanzarote.tuevento](https://www.instagram.com/verbenaslanzarote.tuevento/): carteles de verbenas de toda Lanzarote. Se revisa los martes y los viernes.
- **GomeraVerde** — [gomeraverde.es](https://gomeraverde.es) y **gomeranoticias.com**: prensa digital de La Gomera, con información de fiestas. Se revisan los domingos y los viernes.
- **Diario El Hierro** — [diarioelhierro.es](https://www.diarioelhierro.es): periódico digital de El Hierro, con información de fiestas de los tres municipios. Se revisa los miércoles y los viernes.
- **CanariasFiestas — El Hierro** — [canariasfiestas.es/category/el-hierro](https://www.canariasfiestas.es/category/el-hierro/): programas completos de fiestas de los 3 municipios, con día y hora. Se revisa los miércoles y los viernes.
- **cita.news**: agenda de fines de semana de La Palma, La Gomera y El Hierro.
- **agendalapalma.com** y **visitlapalma.es**: agendas de La Palma.
- **Cooltura Lanzarote**: programas de fiestas y Navidad de los municipios de Lanzarote.

Los programas de los 57 ayuntamientos de las demás islas se mapearon en diciembre de 2026: unas 668 formaciones distintas, que son la guía de qué vigilar en cada isla. Gran Canaria, Fuerteventura y El Hierro se trabajan también desde su categoría de CanariasFiestas, el mismo blog de programas que en Tenerife se lee por la categoría de Tenerife. En cambio, Lanzarote y La Gomera no tienen categoría en ese blog (comprobado el 10 de diciembre de 2026), y La Palma la tiene casi vacía.

#### Webs oficiales

Cada ayuntamiento se lee desde su agenda o sección de fiestas exacta, y Santa Cruz de Tenerife desde su portal propio de fiestas, [fiestasdesantacruz.com](https://fiestasdesantacruz.com/noticias/). Los programas se leen en texto, en PDF o, cuando solo están como imágenes, desde la imagen.

## Datos

La web es estática (Astro 7.4.14, sin SSR) y lee las verbenas en vivo desde Firebase Realtime Database por REST, sin apiKey ni secretos:

- Proyecto: `verbenasdetenerife-b9f68` (europe-west1)
- URL: `https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app`
- Ruta: `/verbenas.json`

La portada espera primero la respuesta de la base de datos (con un tiempo máximo de 4 s) antes de pintar la lista; mientras tanto muestra «Cargando verbenas…». Si la base de datos no responde, agota el tiempo o devuelve la ruta vacía, la web muestra la copia local de `data/verbenas.json` como respaldo.

Cada barrido actualiza **los tres sitios a la vez, en este orden**: primero Firebase (`/verbenas`), después la base local (`verbenas.db`) y `data/verbenas.json`, y por último se sube el JSON a GitHub, que es el único paso que puede pedir permiso a Ángel. Si uno se queda atrás, la web muestra datos viejos.

### Modelo de datos

Cada verbena en `/verbenas` es un objeto con estos campos:

```json
{
  "fecha": "2026-12-11",
  "hora": "16:00",
  "lugar": "Carpa del Teguiseo, plaza de la Mareta",
  "municipio": "Teguise",
  "isla": "Lanzarote",
  "artista": "DJ Fran Bernal, Nueva Stella, Los Conejeros",
  "fuente": "Cooltura Lanzarote — Programa de Navidad de Teguise y La Graciosa 2026-2027",
  "fuente_url": "https://coolturalanzarote.com/articles/...",
  "formato": "programa Navidad",
  "fecha_detectada": "2026-12-10",
  "estado": "activa"
}
```

- `fecha`: ISO `YYYY-MM-DD` (obligatorio para ordenar y filtrar).
- `hora`: texto libre, por ejemplo `23:00`; si no hay hora definida puede indicarse como probable.
- `lugar` y `municipio`: dónde se celebra.
- `isla`: una de las siete (`Tenerife`, `Gran Canaria`, `Lanzarote`, `Fuerteventura`, `La Palma`, `La Gomera`, `El Hierro`). Toda verbena lleva su isla, también las nuevas de otras islas; la web las muestra con el selector de isla.
- `artista`: nombres canónicos separados por comas, tal como vienen del cartel ya normalizado.
- `fuente` y `fuente_url`: origen y enlace a la publicación original, cuando existe.
- `formato`: texto libre que describe el origen (`texto`, `cartel Facebook`, `publicación Instagram`, `programa Navidad`, `PDF programa Navidad`, etc.).
- `fecha_detectada`: cuándo se encontró la verbena. Las altas nuevas guardan la fecha y hora en ISO UTC (por ejemplo `2027-01-05T10:30:00Z`; los registros antiguos conservan solo el día `YYYY-MM-DD`, que se sigue leyendo sin problema).
- `estado`: `activa` o `cancelada`.
- Campos de actividad: `FechaAgregado` (ISO UTC del alta), `FechaEditado` (ISO UTC de la última edición, solo existe si el evento se editó), `cambios` (lista de campos modificados; incluye `deteccion` si cambió `fecha_detectada`), `reAgregado` (`true` al republicar desde la papelera) y `motivoEliminacion` (opcional). Las altas nuevas guardan `fecha_detectada` con hora ISO y `FechaAgregado`, sin `FechaEditado`; las ediciones reciben `FechaEditado` y `cambios` indica qué campos se modificaron. Los registros antiguos conservan `fecha_detectada`; un `FechaEditado` histórico a medianoche sin `cambios` en un registro con `fecha_detectada` sin hora se ignora a efectos de la etiqueta «Modificado». Si una edición directa no trae `FechaEditado`, la reconciliación se la pone en ese momento sin tocar los registros que no hayan cambiado.

Los borrados se archivan en `/eventDeletions` con la forma `{ eventId, deletedBy, deletedAt, eventData, reason }`. La portada lee también ese nodo (lectura pública; escritura reservada a los administradores en `database.rules.json`) y muestra los borrados durante **40 días**. El nodo `/noticias-carnaval` también es de lectura pública y escritura reservada a los administradores en `database.rules.json`. Al restaurar o volver a publicar una verbena se elimina su copia de `/eventDeletions` y el registro queda marcado con `reAgregado: true`. Si una verbena se vuelve a borrar tras haber tenido un archivo antiguo, se renueva esa misma entrada en lugar de duplicarla.

Se guarda cada verbena encontrada, también las de fechas futuras. Sin duplicados y, si un dato no se lee bien, se marca como dudoso en vez de inventarlo.

### Últimos movimientos

La portada muestra en la cabecera la **última actualización** real con día y hora (por ejemplo «19/12/2026 a las 05:27H», en hora de Canarias) y, al pie, el bloque **«Últimos movimientos»** con la misma lógica que la antigua web. La hora sale siempre de un movimiento con hora real leído de los propios eventos (`FechaAgregado`, `FechaEditado` cuando hubo edición, `deletedAt` o una `fecha_detectada` con hora de las altas nuevas), nunca del commit ni del build; si los registros antiguos solo traen fecha (`fecha_detectada` en `YYYY-MM-DD`), se muestra solo el día. Un movimiento con hora real del mismo día se considera más reciente que un alta que solo trae fecha. Un evento nuevo sin `FechaEditado` se muestra como alta usando su `fecha_detectada` con hora; si existe `FechaEditado` real se muestra como modificación aunque no traiga detalle de `cambios`.

- Se muestran 5 movimientos inicialmente, se amplían de 5 en 5 con «Ver más» y se pueden comprimir o cerrar; el máximo es de 50, ordenados del más reciente al más antiguo y con la etiqueta «MÁS RECIENTE» en el primero.
- Cada movimiento indica si es un alta, una modificación, una re-agregación o un borrado, con el icono y la etiqueta de cambios correspondientes. Cuando una verbena aparece como **Modificado** se muestran sus cambios en «Cambios:» (orquesta/artista, lugar, municipio, hora, fecha, fecha de detección, formato, fuente, isla, estado…). `cambios` lo calcula `detectarCambios()` en el panel y en el script de sincronización; si una escritura directa por REST solo pone `FechaEditado`, el build deduce los campos comparando con la versión anterior de `data/verbenas.json` en el historial de git (`scripts/lib/cambios-git.mjs`), sin modificar los datos. Para las ediciones posteriores al último despliegue, la portada hace la misma comparación en el navegador entre Firebase y la copia de los datos incluida en el build, así que el detalle sale al momento también en Firebase Hosting aunque no se haya vuelto a desplegar. Si tampoco así se puede saber, se indica «Sin detalle registrado». Para registrar el dato en origen, Muse y el panel deben escribir con `prepararGuardado()` o `scripts/sync-verbenas.mjs`. Al reconciliar una edición directa, si la instantánea local permite comparar los datos, se recalculan todos los campos cambiados aunque la escritura traiga una lista parcial en `cambios`. El build avisa si `data/verbenas.json` contiene alguna edición real con `FechaEditado` pero sin `cambios` que no se pueda deducir del historial.
- Los registros sin campos de actividad se muestran como altas con `fecha_detectada` (con hora si la trae). Si `FechaAgregado` y `FechaEditado` están a menos de 2 segundos se considera un alta. `FechaEditado` solo existe cuando el evento se editó; los `FechaEditado` históricos a medianoche sin `cambios` en registros con `fecha_detectada` sin hora (rellenos automáticos) no se marcan como modificados: se muestran como altas. Guardar una edición sin cambiar ningún campo no actualiza `FechaEditado` ni la marca como modificada.
- Los borrados muestran el motivo (climatológica, defunción, cancelación, duplicada, errónea u otro) y solo aparecen durante 40 días. Las verbenas en estado `cancelada` también se presentan como borrado en la línea de tiempo.

### Muro Cerrado

Al final de la portada, después de «Últimos movimientos», se muestra la sección **«Muro Cerrado»** (`src/components/Muro.astro`), de solo lectura. Lee el nodo público `/mensajes-recibidos` de Firebase Realtime Database, descarta las entradas sin texto y muestra como máximo los **40 mensajes más recientes** ordenados por `fecha` descendente. De cada mensaje se publica el texto (`mensaje`), el autor (`usuario`, o `autor` si existiera, con «Anónimo» como respaldo), la fecha (`fecha`), formateada en español, y los metadatos que vengan con valor: `publicacion`, `baile`, `red`, `donde`, `formacion` y `perfil`; no se muestran los campos internos `estado` ni `autorizado`. No tiene formulario ni respuestas y todo el texto se escapa antes de insertarlo en el DOM.

- **Reglas** (`database.rules.json`): `/mensajes-recibidos` es de lectura pública (con índice por `fecha`) y solo se puede escribir con los usuarios administradores de siempre. Requiere `firebase deploy --only database`.
- **Limpieza automática** (`.github/workflows/limpiar-mensajes.yml` + `scripts/limpiar-mensajes.mjs`): un cron diario a las 05:00 UTC borra los mensajes con más de **40 días** según su campo `fecha` (fecha de Canarias); los que no tienen fecha válida se conservan y se avisan. Usa el entorno de GitHub Actions `FIREBASE` (secretos `USUARIO` con el email admin y `CONTRASENIA`, y variable `FIREBASE_API_KEY` con la clave web pública del panel; también acepta `FIREBASE_API_KEY`, `FIREBASE_AUTH_EMAIL`, `FIREBASE_AUTH_PASSWORD` o una cuenta de servicio en `FIREBASE_SERVICE_ACCOUNT`) y nunca guarda credenciales en el repo. Si faltan los secretos, el workflow no falla: avisa en el resumen y termina en verde sin tocar la base (el script lo permite con `PERMITIR_SIN_CREDENCIALES=1`; sin esa variable, `ejecutar` falla). El script admite simulación (`node scripts/limpiar-mensajes.mjs plan`) y borrado real (`ejecutar`). También se puede lanzar a mano desde Actions (`workflow_dispatch`).

### Sincronización automática y reconciliación

Los barridos y las escrituras directas de agentes usan la capa común `scripts/lib/verbenas-sync.mjs` (`sincronizar()` y `reconciliar()`), que conserva los metadatos de actividad, registra altas, ediciones y re-agregados, archiva los borrados en `/eventDeletions` y mantiene al día `data/verbenas.json`, `admin/papelera.json` y la instantánea local `admin/estado-sincronizado.json` (ignorada por git). El orden de escritura es siempre **Firebase primero** y después los ficheros locales; la subida a GitHub sigue siendo un paso aparte.

El CLI `scripts/sync-verbenas.mjs` funciona en **simulación (dry-run)** salvo que se indique `--aplicar`:

```bash
node scripts/sync-verbenas.mjs reconciliar                 # simula la reconciliación
node scripts/sync-verbenas.mjs reconciliar --aplicar       # aplica cambios directos detectados
node scripts/sync-verbenas.mjs sincronizar lote.json --modo parcial
node scripts/sync-verbenas.mjs sincronizar lista.json --modo reemplazo --motivo "No figura en el barrido" --aplicar
node scripts/sync-verbenas.mjs --help
```

- La primera reconciliación solo crea `admin/estado-sincronizado.json` sin tocar los registros antiguos. A partir de ahí detecta altas, ediciones y bajas directas en Firebase, incluidas las bajas físicas que no tenían archivo en `/eventDeletions`, y les añade la actividad o el archivo que falte. Si una edición directa cambia datos, los `cambios` se recalculan contra la instantánea anterior para no quedarse con una lista parcial (por ejemplo, solo `orquestas`).
- `--modo parcial` (por defecto) solo procesa las verbenas incluidas en la entrada. `--modo reemplazo` archiva como bajas las que no aparezcan en la entrada, con el motivo indicado en `--motivo`.
- Para editar fecha, lugar o artista sin confundirlo con una baja seguida de un alta, incluye en la entrada la `clave` anterior de esa verbena.
- Si el JSON local y Firebase han cambiado de forma distinta, la reconciliación devuelve un conflicto sin escribir; se resuelve con `--resolver firebase` o `--resolver json`.
- `--actor` personaliza el autor que queda en `eventDeletions`; `--sin-firebase` usa solo el JSON local para pruebas; `--raiz`, `--json`, `--papelera`, `--snapshot` y `--env` permiten trabajar con rutas alternativas. Las credenciales se leen de `admin/.env.local` o de variables de entorno y nunca se guardan en el repositorio; las pruebas usan directorios temporales y Firebase simulado, sin tocar producción.

### Actualizar las verbenas en Realtime Database

1. En la consola de Firebase, abre Realtime Database del proyecto `verbenasdetenerife-b9f68`.
2. Añade o edita entradas bajo el nodo `/verbenas` con el formato anterior.
3. La web las muestra en la siguiente visita (lectura por REST, sin necesidad de redesplegar).

### Archivos de datos

- `data/verbenas.json`: 152 verbenas actuales de las siete islas (a 12 de diciembre de 2026).
- `data/cuentas.json`: 224 cuentas de Facebook clasificadas (nombre, tipo, municipio). Es información pública y sirve como contenido inicial y como página de fuentes.
- `data/instagram-cuentas.json`: 99 cuentas relevantes de Instagram.
- `data/formaciones.json`: 484 formaciones con sus nombres canónicos, alias y recuentos de actuaciones en 2024 y 2025. Copia de respaldo del nodo `/formaciones` de Firebase (lectura pública, escritura solo con los usuarios autorizados), que guarda cada formación con los campos `nombre`, `tipo`, `cuentas`, `c2024` y `c2025`.
- `data/formaciones-redes.json`: redes y contactos de 265 formaciones (202 con Facebook, 202 con Instagram, 27 con web propia, 27 con YouTube y 23 con email; en las fichas antiguas algunos enlaces de YouTube quedaron guardados en el campo `website`), por nombre canónico. Se nutre de las cuentas que ya monitorizamos, del archivo histórico `orchestraArchive.json` del proyecto DeBelingo antiguo (319 formaciones) y de búsquedas web de los nombres que no estaban en ninguna base local: la de diciembre de 2026 sobre las 200 formaciones que no tenían ningún enlace encontró perfiles verificados para 109 y detectó 5 duplicados canónicos, que se eliminaron fusionando alias y enlaces únicos en la ficha de la base de 2025 (El Ferna en Fernandito, Seis de Seis en Seisd6, Bomba de Fuerteventura en Grupo Bomba, Que Chimba en Qué Chimba y Tributo A Frankie Ruiz en Sergio Tejera); las 90 restantes no tienen perfil público fiable localizable (aunque actúen en verbenas) y no muestran enlaces. Solo se añaden perfiles verificados, nunca handles construidos por patrón.
- `data/historico.json`: 1.307 eventos de 2024-2025 (31 municipios de Tenerife), que alimentan la página de Estadísticas.
- `data/carnaval-2026.json`: 103 actuaciones del Carnaval de Santa Cruz de Tenerife 2026. La página de Carnaval ya no muestra el cartel ni los artistas: solo deduce de este archivo los horarios y escenarios de referencia (sin nombres de artistas), ubicados en las fechas reales del Carnaval de Santa Cruz 2027 (calle del 19 al 28 de febrero, Coso el martes 23), a la espera de la programación oficial de 2027, cuando habrá que ajustar horarios y escenarios.
- `data/noticias-carnaval.json`: copia de respaldo de las noticias de Carnaval (array con los mismos objetos que el nodo público `/noticias-carnaval` de Firebase Realtime Database: `fecha_detectada`, `titulo`, `resumen`, `municipio`, `isla`, `fuente` y `fuente_url`). La página de Carnaval pinta primero este JSON y después lo sustituye por lo que devuelva Firebase; si no hay noticias (o el nodo viene vacío tras la limpieza de temporada), la lista no se muestra. El workflow diario refresca este archivo desde `/noticias-carnaval` (ordenado de más reciente a más antigua) y lo sube solo si hay cambios; al cerrar la temporada, la limpieza del 15 de marzo lo vacía.
- `data/aemet-avisos.json`: snapshot de los avisos AEMET vigentes de las siete islas, generado por `scripts/fetch-aemet-avisos.mjs` en cada despliegue (también con `npm run fetch-aemet`); es la base local de los avisos de las tarjetas y en la web se mezcla con los de Tenerife en vivo.

## La web

- **Cabecera**: el título «VERBENAS Y ORQUESTAS CANARIAS BAILOTEO» se anima letra a letra, pero se agrupa por palabras y usa un tamaño fluido (`clamp`) para que se vea completo en móvil, saltando de línea en los espacios en vez de recortarse.
- **Modo claro y oscuro**: el menú de la cabecera incluye un botón minimalista (sol/luna) para alternar entre el tema oscuro (por defecto) y el claro en todas las páginas. La preferencia se guarda en `localStorage` (`tema`) y se aplica antes de pintar con un script en `<head>` para evitar parpadeos; también se sincroniza entre pestañas y adapta el `theme-color` del navegador.
- **Portada**: próximas verbenas por día, con buscador (lupa en el banner), contador con el total de verbenas, días, municipios e islas (según el filtro activo), el tiempo de cada municipio de las siete islas (Open-Meteo, con las coordenadas de las 88 cabeceras municipales y enlace a Windy) y los avisos de AEMET sobre la propia tarjeta del evento cuando afectan a la zona de avisos de su municipio (según el detalle oficial de AEMET municipios por zonas) y a su fecha: en el build se descargan los RSS de AEMET de las siete islas con `scripts/fetch-aemet-avisos.mjs` y el despliegue se repite cada 3 horas, y los avisos de Tenerife se refuerzan en vivo con el servicio de Vercel. El listado conserva el día anterior (calculado en hora de Canarias) y oculta las fechas más antiguas. No hay filtros separados de municipio ni de fecha: solo el buscador de texto y el selector de isla. Los nombres destacados de los carteles siguen siendo los canónicos de la base de datos de 2025, a la que se identifica cada cartel; los artistas del cartel que no están en esa base se muestran con su nombre original, para que la tarjeta anuncie siempre a todos (y la línea «Cartel:» solo aparezca cuando los nombres canónicos difieren del texto original). Las tarjetas de la portada no muestran los recuentos de actuaciones de años anteriores de esas formaciones; esos datos quedan solo en las páginas de Formaciones y Estadísticas. Al pulsar una tarjeta se despliega la información de la verbena; un texto discreto «Más información» con una flecha al pie de la tarjeta lo indica (al abrirla pasa a «Ocultar» y la flecha se gira) y permite abrirla también con el teclado.
- **Selector de isla**: en la portada y en Estadísticas, una fila de píldoras con la silueta real de cada isla canaria (iconos en `public/islas/`, generados a partir de los contornos de Natural Earth 1:10m, dominio público, y simplificados para que se lean a 22 px). Por defecto, la isla seleccionada es Tenerife. En la vista de «Todas las islas», cada tarjeta de la portada muestra su isla (icono + nombre); el buscador también encuentra verbenas por el nombre de la isla. La búsqueda de texto (lupa del banner) sigue funcionando dentro de la isla seleccionada; no hay filtros separados de municipio ni de fecha. Las islas sin verbenas todavía muestran «Todavía no hay verbenas de … Estamos ampliando la lista isla a isla.» En Estadísticas, los datos históricos de 2024 y 2025 son solo de Tenerife: al elegir otra isla en esos años se muestra una nota y las secciones quedan vacías.
- **Transporte público en las tarjetas**: la tabla de operadores (y las coordenadas de los municipios y las islas del selector) está en `src/data/islas-constantes.mjs`. Al desplegar una verbena, el botón de guaguas muestra el operador propio de su isla y enlaza a su web oficial, en vez de poner TITSA en todas: TITSA (Tenerife, `https://titsa.com/`), Global (`https://guaguasglobal.com/`) y Guaguas Municipales en Las Palmas de Gran Canaria (`https://guaguas.com/`), IntercityBus (Lanzarote, `https://arrecifebus.com/`), Tiadhe (Fuerteventura, `https://www.tiadhe.com/`), TILP (La Palma, `https://www.tilp.es/`), Guaguagomera (La Gomera, `https://www.guaguagomera.com/`) y Transhierro (El Hierro, `https://transhierro.com/`). Junto a él se mantiene «🚏 Ruta en guagua» (Google Maps en modo transporte público hasta el lugar del evento) y «🧭 Cómo llegar» (en coche). Además, el botón «🚕 Taxi 922 714 462» abre el marcador con la centralita de taxis del **municipio** de la verbena (tabla `TAXIS_POR_MUNICIPIO` en `src/data/taxis-canarias.mjs`, con teléfonos verificados de fuentes oficiales para los municipios con verbenas actuales y respaldo `TAXIS_POR_ISLA` para municipios nuevos), y al pie del detalle se enlazan el directorio de taxis del municipio y las paradas en Google Maps.
- **Estadísticas**: «Estadísticas de Verbenas en Canarias», con top 15 de actuaciones por orquesta, por mes, ranking completo y comparativa interanual, con años 2024, 2025 y 2026. Los datos de 2024 y 2025 vienen de `data/historico.json` y los del año en curso arrancan de `data/verbenas.json` del build y se refrescan en vivo desde `/verbenas` de Firebase al cargar la página (igual que la portada, sin apiKey), recalculando los paneles si hay altas o cancelaciones; si Firebase no responde, se conserva la copia del build.
- **Formaciones**: las 484 formaciones de la base, con sus alias, actuaciones en 2024 y 2025 y enlaces a sus perfiles verificados de Facebook, Instagram, web, YouTube (▶️) o email cuando se han podido verificar; las 90 sin perfil público fiable muestran «Sin contacto disponible». La página arranca del build y al cargar se refresca en vivo desde Firebase: `/formaciones` actualiza o añade formaciones sobre la base del build (si hay altas nuevas se crean sus tarjetas) y `/verbenas` recalcula los recuentos de 2026 y la última verbena (misma identificación de carteles que en el build, en `public/admin/formaciones.js`), reordenando las tarjetas; los contactos siguen viniendo de `data/formaciones-redes.json`. Si Firebase no responde, se conserva la copia del build.
- **Carnaval**: la cabecera dice «Carnavales de Canarias» y separa dos bloques, **«Carnaval de Santa Cruz de Tenerife»** y **«Carnavales del resto de Canarias»**, cada uno con sus noticias y sus bailes en la agenda. La separación se decide por isla y municipio (`esDeSantaCruz()`, tanto en el build como en el script de Firebase): si la isla no es Tenerife, va al resto (así «Santa Cruz de La Palma» no se mezcla con Santa Cruz de Tenerife); sin municipio, solo se asigna a Santa Cruz si el título lo menciona. Las **noticias** vienen de `/noticias-carnaval` (lectura pública en Firebase, con `data/noticias-carnaval.json` como respaldo en el repo): ordenadas de más reciente a más antigua por `fecha_detectada`, con título, resumen, municipio/isla, fecha en hora canaria y enlace a la fuente; cada subbloque y cada sección se ocultan si no tienen contenido. Los **bailes de la agenda principal** son eventos de `/verbenas` cuyo `formato` contiene «Carnaval» o cuya fecha cae en el tramo 19–28 de febrero, sin duplicados y con el mismo filtro de fechas que la portada, repartidos entre los dos bloques; sus tarjetas ocupan todo el ancho, igual que las de noticias. Al final queda un bloque de **«Horarios y escenarios de referencia · Carnaval 2027»** con las fechas del Carnaval de Santa Cruz 2027 (calle del 19 al 28 de febrero, Coso el martes 23; el tramo 19–28 de febrero también filtra los bailes de la agenda), días, escenarios y horas de referencia tomados del esquema de 2026, con buscador y píldoras de día, **sin artistas** y avisando de que habrá que ajustar los horarios cuando salga la programación oficial (el jueves 25 no tiene actos de referencia). El bloque de contenido solapa la cabecera azul con fondo claro (`#f9fafb`) para que los títulos negros de las secciones se vean con contraste, y el título «Carnavales de Canarias» con su subtítulo quedan centrados verticalmente en la cabecera (`display: flex; justify-content: center`). La sección solo está activa del 1 de enero al 15 de marzo; fuera de ese periodo el enlace del menú se oculta y la página muestra un aviso. Al terminar el 15 de marzo, la limpieza automática borra las noticias de `/noticias-carnaval` y vacía el respaldo local para que la siguiente temporada empiece limpia.
- **Bio y redes**: historia del proyecto desde 2006 y vuelta en diciembre de 2026 al nombre Verbenas y Orquestas Canarias Bailoteo, con cuentas en Facebook e Instagram (@verbenascanariasorquestas). Entre marzo de 2026 y diciembre de 2026 la única vía oficial fue el canal de Telegram automatizado.
- **Iconos de redes en el pie**: al final de la portada y del resto de páginas, el pie muestra dos iconos circulares que enlazan con Instagram (`https://www.instagram.com/verbenascanariasorquestas/`) y Facebook (`https://www.facebook.com/profile.php?id=61597290429109`) en una pestaña nueva.
- **Contador de visitas**: debajo de los iconos del pie se muestra el total de visitas guardado en `/visitas/total` de Firebase Realtime Database. Se cuenta una sola vez por pestaña/sesión del navegador mediante `sessionStorage` (`visita_contada`): cambiar de sección o recargar no suma; al cerrar la pestaña y volver a entrar, sí. El incremento usa el ETag de Firebase (`X-Firebase-ETag`/`If-Match`) con reintentos ante escrituras simultáneas, y la regla de `database.rules.json` solo permite crear el contador en 1 o sumar exactamente 1, sin admitir valores arbitrarios ni borrado. No usa cookies propias ni añade secretos.
- **Método y fuentes**: cómo se hace la lista, fuentes y calendario semanal de barridos de las siete islas. Oculto del menú desde el 12 de diciembre de 2026; la página sigue existiendo en `/metodo/` y su contenido está reproducido más arriba.
- **Google tag**: todas las páginas construidas con `src/layouts/Layout.astro` cargan la etiqueta de Google Analytics 4 (`G-9120MN478L`, propiedad `verbenastenerife` → flujo `VerbenasTenerife`) justo después de abrir `<head>`; el panel de `public/admin/` no la incluye.
- **Resumen bajo el selector de islas**: la línea «47 verbenas · 11 días · 24 municipios» se muestra como texto informativo en una sola línea con separadores, sin píldoras ni aspecto de botón.
- **Pie de página**: el bloque con «© Verbenas y Orquestas Canarias Bailoteo» y las redes queda más arriba, con menos margen superior (`main` y `site-footer`), para que no deje tanto hueco antes del copyright. La línea «Desarrollado con 💙 para la comunidad de Canarias» queda centrada verticalmente entre el contador de visitas y los enlaces legales (mismo margen arriba y abajo).
- **Robots y sitemap**: `src/pages/robots.txt.ts` y `src/pages/sitemap.xml.ts` generan `robots.txt` (con la URL del sitemap y `Disallow` para `admin/`) y `sitemap.xml` con las ocho páginas públicas, usando la URL y la base de cada build (GitHub Pages o Firebase Hosting). Google Search Console muestra «No se ha podido obtener» al leer sitemaps en `*.github.io` (bloqueo conocido de GitHub Pages a Googlebot); los ficheros son válidos y funcionan para otros rastreadores, y en Search Console conviene confiar en los enlaces internos y en Solicitar indexación. Con un dominio propio se leería el sitemap sin cambios.
- **IndexNow**: `public/80145ef53234d2aa186960e91de39a66.txt` es la clave pública de IndexNow y `scripts/indexnow.mjs` envía las URLs del sitemap publicado (o las indicadas con `--url`) al endpoint global `api.indexnow.org`, que las comparte con Bing, Yandex, Seznam, Naver, Yep, Amazon e Internet Archive (Google no participa). La clave se sirve en la subruta del sitio y se indica con `keyLocation`. Uso: `npm run indexnow` o `npm run indexnow -- --url <URL>`; requiere que el fichero de clave ya esté desplegado. No conviene reenviar URLs sin cambios con frecuencia.
- **Privacidad y Términos**: textos actualizados el 18 de diciembre de 2026 con el nombre actual y las siete islas; explican las fuentes públicas de la agenda, los servicios externos (Firebase, Open-Meteo, avisos de AEMET, Google Fonts, Google Analytics 4 y Maps), las cookies de Google Analytics, el uso de `sessionStorage` para el contador de visitas, la ausencia de cuentas y datos personales, y los derechos de acceso, rectificación y eliminación.

## Desarrollo local

El proyecto usa **Node >= 26.0.0** (la versión de `.nvmrc`); Astro 7 exige al menos la 22.23.4.

```bash
npm install
npm run dev
npm run build
```

`npm run build` debe pasar antes de subir. La lista de la portada se pinta con JavaScript: primero espera a Firebase (hasta 4 s) y, solo si falla, tarda o viene vacía, usa la copia local de `data/verbenas.json`; un rastreador sin JS ve el estado vacío, eso es normal.

### Admin local de verbenas (`admin/`)

Panel local (solo en tu máquina, en `http://127.0.0.1:8787`) para mantener la lista de verbenas sin tocar JSON a mano, adaptado del antiguo Admin de DeBelingo. Permite añadir, editar, borrar con motivo, ver la papelera (`admin/papelera.json`, fuera de git), **restaurar pasando por el formulario** para revisar los datos antes de republicar (queda como «Re-agregado») y **eliminar definitivamente** una copia de la papelera. Los borrados se archivan también en `/eventDeletions` con motivo y no se permite duplicar una copia en la papelera. Tras cada cambio actualiza la instantánea `admin/estado-sincronizado.json` para que la reconciliación automática no confunda las escrituras del panel con escrituras directas.

```bash
cp admin/.env.example admin/.env.local   # rellena FIREBASE_API_KEY y el usuario admin (nunca se commitea)
npm run admin
```

- Sin `admin/.env.local` el panel funciona en **solo lectura** (Firebase permite leer sin clave; escribir devuelve 401: hace falta un usuario de Firebase Authentication del proyecto). Las credenciales viven solo en ese fichero local, nunca en el repo.
- Cada cambio sigue el orden de sincronización del proyecto: **primero Firebase** (`/verbenas` con la clave determinista fecha-lugar-artista y, en borrados, el archivo en `/eventDeletions`), **después** `data/verbenas.json`, `admin/papelera.json` y la instantánea local. Las altas guardan `fecha_detectada` con hora y `FechaAgregado`; las ediciones guardan `FechaEditado` y `cambios`; los re-agregados usan `reAgregado`. Los registros antiguos no reciben fechas inventadas. La subida a GitHub no es automática: solo al pulsar «Subir a git» (commit + push de `data/verbenas.json` a `main`).
- Es una herramienta de un solo usuario sin dependencias npm: servidor Node (`admin/server.mjs`) + página estática (`admin/index.html`/`app.js`), que reutiliza `public/admin/activity.js` para generar la actividad. No se despliega a la web.

### Admin en la web (`public/admin/`, Firebase Hosting — sin coste)

El mismo panel se publica en **`https://verbenasdetenerife-b9f68.web.app/admin`**. Es una página estática servida por Firebase Hosting (plan gratuito Spark, sin Cloud Functions ni Blaze): hace login con **Firebase Auth** y escribe **directamente en la Realtime Database** con el SDK web, en la misma ruta `/verbenas` que lee la portada. Por eso **cualquier cambio aquí se ve en la web al instante**. GitHub Pages sigue publicando la web como hasta ahora, y Firebase Hosting publica **también la web completa como respaldo** en la raíz del mismo sitio (`https://verbenasdetenerife-b9f68.web.app/`), por si cae GitHub Pages.

- El panel web registra la misma actividad que el local: al añadir guarda `fecha_detectada` con hora y `FechaAgregado` (sin `FechaEditado`), al editar guarda `FechaEditado` y `cambios`, al borrar pide motivo y archiva en `/eventDeletions`, y en la papelera permite **restaurar** (carga los datos en el formulario para republicar como «Re-agregado») o **eliminar definitivamente**. También avisa si se intenta crear o borrar una verbena que ya tiene copia en la papelera.
- Seguridad en las reglas (`database.rules.json`, desplegadas): `/verbenas`, `/eventDeletions`, `/noticias-carnaval`, `/formaciones` y `/mensajes-recibidos` se pueden **leer** sin autenticar (la web los necesita) y solo se pueden **escribir** con los usuarios autenticados `atrujimar@gmail.com` o `atrujimar@yahoo.com`. Un anónimo recibe 401 al intentar escribir (comprobado). Para dar acceso a otro email, basta con añadirlo a esa regla y volver a desplegarla (`firebase deploy --only database`). `/visitas/total` se puede leer sin autenticar y solo admite crear el valor 1 o incrementar el valor actual en 1; no permite fijar otro número ni borrarlo.
- La configuración web de Firebase en `public/admin/app.js` es pública (apiKey, projectId, appId del proyecto); **no es un secreto**. El usuario se crea en Firebase Console → Authentication → Users (email + contraseña).
- `npm run build` genera `dist/` (la web) con `dist/admin/` (el panel, `activity.js` y el snapshot `data-verbenas.json` que marca qué verbenas están también en el JSON local); `scripts/copy-admin.mjs` añade ese snapshot al build.
- No hay botón de «subir a git» en la versión web: la web lee Firebase en vivo y `data/verbenas.json` se regenera en cada barrido. Para publicar cambios en GitHub, usar el admin local.
- Despliegue (CLI de Firebase ya autenticada en la máquina de Ángel):

```bash
npm run build:firebase   # Astro con base '/' en dist-firebase/ + panel en dist-firebase/admin/
firebase deploy --only hosting,database --project verbenasdetenerife-b9f68
```

`build:firebase` usa `FIREBASE_BUILD=1` en `astro.config.mjs` para generar las rutas en la raíz (sin el prefijo `/verbenasyorquestascanariasbailoteo/` de GitHub Pages); conviene refrescar antes los avisos AEMET con `node scripts/fetch-aemet-avisos.mjs`. El workflow de Pages no se ha tocado: `npm run build` sigue generando el sitio de GitHub Pages en `dist/`.

## Publicación

Al hacer push a `main`, el workflow `.github/workflows/deploy.yml` construye el sitio con Astro 7 (la versión de `.nvmrc`) y lo publica en GitHub Pages. El mismo workflow se repite cada 3 horas para refrescar los avisos AEMET, y antes de construir descarga los feeds RSS de AEMET de las siete islas con `scripts/fetch-aemet-avisos.mjs`. En el repositorio hay que tener activado Pages con origen **GitHub Actions**. Los archivos de workflow no se pueden editar por la API de GitHub (devuelve 403): hay que hacerlo por la web o el navegador.

- **Limpieza diaria de mensajes** (`.github/workflows/limpiar-mensajes.yml` + `scripts/limpiar-mensajes.mjs`): a las 05:00 UTC borra de `/mensajes-recibidos` los mensajes con más de 40 días. Usa el entorno `FIREBASE` con los secretos `USUARIO` (email admin) y `CONTRASENIA` y la variable `FIREBASE_API_KEY` (clave web pública) (o los antiguos `FIREBASE_API_KEY`, `FIREBASE_AUTH_EMAIL`, `FIREBASE_AUTH_PASSWORD` o `FIREBASE_SERVICE_ACCOUNT`); si faltan, el workflow no falla: termina en verde con un aviso en el resumen sin tocar la base.
- **Limpieza de noticias de Carnaval** (`.github/workflows/limpiar-noticias-carnaval.yml` + `scripts/limpiar-noticias-carnaval.mjs`): el 15 de marzo a las 23:30 UTC (23:30 en Canarias, al terminar el último día activo de la sección) borra todas las entradas de `/noticias-carnaval`, vacía `data/noticias-carnaval.json` y sube el cambio a `main` para desplegar la web. Usa el mismo entorno `FIREBASE` y credenciales que la limpieza de mensajes; si faltan, avisa en el resumen y termina en verde sin tocar la base. Por seguridad, el script solo borra entre el 15 y el 31 de marzo (hora de Canarias) salvo que se pase `--forzar`; admite simulación (`node scripts/limpiar-noticias-carnaval.mjs plan`) y borrado real (`ejecutar`), y también se puede lanzar desde Actions (`workflow_dispatch`).
- **Actualización diaria desde Firebase** (`.github/workflows/actualizar-verbenas.yml` + `scripts/actualizar-verbenas-firebase.mjs`): una vez al día (07:00 UTC) lee `/verbenas`, `/formaciones` y `/noticias-carnaval` por la URL pública de Firebase, sin credenciales, y actualiza `data/verbenas.json`, `data/formaciones.json` y `data/noticias-carnaval.json` **solo si hay cambios**, usando `GITHUB_TOKEN` para el commit. El push a `main` dispara a su vez la compilación y el despliegue de Pages. Para verbenas conserva los `cambios` de las ediciones (los toma del build o los deduce del historial de git con `completarCambios()`), ordena los registros de forma estable y aborta sin escribir si `/verbenas` no responde o devuelve una lista vacía. Para formaciones fusiona por nombre lo que haya en `/formaciones` sobre `data/formaciones.json` (actualiza las existentes, añade las nuevas al final y nunca borra las del repo aunque Firebase traiga solo una parte), ordenando las nuevas por recuento; si `/formaciones` aún no existe o está vacío, se salta sin tocar el JSON. Para noticias de Carnaval sustituye el array por lo que haya en `/noticias-carnaval` (normalizado a los siete campos públicos y ordenado de más reciente a más antigua); si la lectura falla, mantiene el JSON local. La portada, Estadísticas, Formaciones y Carnaval leen Firebase en vivo en cada visita; este workflow mantiene al día la copia del repo (respaldo de esas páginas e historial de git para deducir `cambios`). La base local `verbenas.db` no la actualiza GitHub Actions: se refresca en la máquina de Ángel con la sincronización local. También se puede lanzar a mano desde Actions (`workflow_dispatch`).

### Dependencias y Node.js

- **Dependabot** (`.github/dependabot.yml`) revisa a diario las dependencias npm (04:30 UTC) y las versiones de las GitHub Actions (05:30 UTC), agrupando todas las actualizaciones en un solo PR con las etiquetas `dependencias` y `github-actions`.
- **CI** (`.github/workflows/ci.yml`) instala y compila el proyecto con `npm ci` y `npm run build` en cada push y en cada PR a `main`.
- **Auto-merge** (`.github/workflows/auto-merge.yml`) se ejecuta al terminar CI (`workflow_run`, porque GitHub bloquea `pull_request_target` por defecto en repos públicos), comprueba que el check `Build` esté en verde y fusiona los PR de Dependabot borrando la rama. También se puede lanzar a mano desde Actions. Los PR de npm se fusionan con el `GITHUB_TOKEN` normal; los que tocan `.github/workflows/` necesitan el secreto `AUTO_MERGE_TOKEN` (un PAT con permiso `workflow`), y sin él se dejan abiertos para fusionarlos a mano.
- **Node.js LTS** (`.github/workflows/update-node.yml` + `scripts/update-node-version.mjs`) comprueba a diario la última LTS, actualiza `.nvmrc`, `engines` de `package.json` y del lockfile y la documentación, y solo sube el cambio si `npm ci` y `npm run build` pasan con la nueva versión. Se puede lanzar a mano desde la pestaña Actions.

El repositorio se renombró a `https://github.com/AngelTrujilloMarrero/verbenasyorquestascanariasbailoteo.git` (GitHub avisa al hacer push desde la URL antigua). La web se publica en `https://AngelTrujilloMarrero.github.io/verbenasyorquestascanariasbailoteo/`.

> Nunca se guardan secretos en este repo: ni `firebase-config.json`, ni claves de servicio, ni apiKeys. La web solo usa la URL pública de la base de datos.
