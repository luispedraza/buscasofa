# Manual de búsqueda de gasolineras por distancia

## Qué permite hacer

En la página **Buscador** puedes limitar la lista de gasolineras a un radio de **5, 10, 20 o 50 km**. La distancia se puede medir desde:

- **Tu ubicación:** la posición proporcionada por el navegador.
- **La ciudad seleccionada:** un punto aproximado calculado con las coordenadas de las gasolineras de esa ciudad.

La provincia y el tipo de combustible se combinan con el radio. La ciudad normalmente filtra por municipio; la excepción es cuando eliges **Desde la ciudad seleccionada** y activas un radio: entonces la ciudad sirve como centro y pueden aparecer estaciones de municipios cercanos.

## Abrir la página

En la aplicación, abre **Buscador** en la barra de navegación. La dirección local suele ser:

```text
http://localhost:5173/lista
```

Para iniciar la aplicación desde PowerShell, sitúate en la carpeta del proyecto y ejecuta:

```powershell
npm.cmd run dev
```

Deja esa terminal abierta mientras usas la aplicación. Para detener el servidor, vuelve a la terminal y pulsa **Ctrl+C**.

## Buscar gasolineras

1. Opcionalmente, selecciona una **Provincia**.
2. Selecciona una **Ciudad**. Es necesario elegir una ciudad para medir desde ella.
3. Opcionalmente, selecciona un **Tipo de combustible**.
4. Al elegir una ciudad, el centro cambia automáticamente a **Desde la ciudad seleccionada**. Si prefieres medir desde el dispositivo, puedes cambiarlo a **Desde mi ubicación**.
5. Elige **5 km**, **10 km**, **20 km** o **50 km**.

Si dejas el selector **Distancia** sin valor, no se aplica el filtro por radio.

### Ejemplo: Sevilla, Santiponce y 50 km

Para buscar gasolineras a 50 km o menos del centro aproximado de Santiponce:

1. Selecciona **SEVILLA** como provincia.
2. Selecciona **Santiponce** como ciudad.
3. Comprueba que el centro haya cambiado a **Desde la ciudad seleccionada**.
4. Elige **50 km**.

En este modo, Santiponce indica el centro del radio. La lista puede incluir estaciones de otros municipios de la provincia de Sevilla que queden dentro de esos 50 km. Si seleccionas un combustible, también se aplica ese filtro.

Si, en cambio, seleccionas **Desde mi ubicación**, Santiponce sigue actuando como filtro de municipio: solo aparecerán estaciones registradas en Santiponce y dentro del radio desde el dispositivo.

## Cómo se determina el centro

### Desde mi ubicación

Al seleccionar una distancia, la aplicación intenta obtener tu ubicación; el navegador puede pedirte permiso para compartirla. Si está disponible, la aplicación mide el radio desde la posición recibida. La solicitud se realiza al activar este filtro, no al abrir la página.

La geolocalización necesita permiso del navegador y un contexto seguro, como `localhost` durante el desarrollo o HTTPS en la aplicación publicada. Si no se puede obtener la ubicación, aparece un aviso y el radio no se aplica. Puedes cambiar el centro a **Desde la ciudad seleccionada** para buscar sin la ubicación del dispositivo.

Si también seleccionas una ciudad y mantienes este centro, la ciudad limita los resultados a ese municipio; el radio se mide desde el dispositivo.

### Desde la ciudad seleccionada

La aplicación calcula un punto aproximado promediando las latitudes y longitudes de las gasolineras de la ciudad seleccionada. Si también has seleccionado provincia, solo usa las estaciones de esa provincia.

Este punto **no es el centro geográfico oficial del municipio**. Es una aproximación derivada de los datos disponibles y puede variar cuando cambian las gasolineras o sus coordenadas.

Cuando hay un radio activo, la ciudad seleccionada se usa como centro, no como filtro de municipio. Por eso pueden aparecer estaciones de otros municipios dentro del radio. La provincia y el tipo de combustible, si se seleccionaron, siguen limitando los resultados. Si no hay un radio activo, la ciudad vuelve a filtrar por municipio.

## Cómo se combinan los filtros

La provincia y el combustible seleccionado siempre se aplican como filtros. Con **Desde la ciudad seleccionada** y un radio activo, se muestran las estaciones que:

- pertenecen a la provincia de Sevilla;
- están a la distancia elegida o menos del centro aproximado de Santiponce;
- y, si seleccionaste combustible, ofrecen ese combustible.

Con **Desde mi ubicación**, la ciudad sí sigue siendo un filtro estricto y el radio se mide desde el dispositivo. Sin un radio activo, la ciudad también filtra los resultados por municipio.

## Si no aparecen resultados

- Comprueba que la provincia y la ciudad sean las correctas.
- Prueba con un radio mayor o quita algún filtro.
- Si buscas alrededor de la ciudad, comprueba que el centro sea **Desde la ciudad seleccionada** y que hayas elegido un radio.
- Comprueba si la provincia o el tipo de combustible están limitando la lista.
- Si usas **Desde mi ubicación**, comprueba el permiso de ubicación o cambia a **Desde la ciudad seleccionada**.
- Las estaciones sin coordenadas válidas no pueden incluirse en una búsqueda por distancia.
- Si buscas desde una ciudad, selecciona primero la provincia para evitar ambigüedades con municipios que tengan el mismo nombre.
