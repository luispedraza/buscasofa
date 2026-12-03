# Manual de búsqueda de gasolineras por distancia

## Qué permite hacer

En la página **Buscador** puedes limitar la lista de gasolineras a un radio de **5, 10, 20 o 50 km**. La distancia se puede medir desde:

- **Tu ubicación:** la posición proporcionada por el navegador.
- **La ciudad seleccionada:** un punto aproximado calculado con las coordenadas de las gasolineras de esa ciudad.

La provincia, la ciudad, el tipo de combustible, el centro y el radio se combinan. Una gasolinera aparece solo si cumple todos los filtros activos.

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
4. En el selector del centro, elige **Desde mi ubicación** o **Desde la ciudad seleccionada**.
5. Elige **5 km**, **10 km**, **20 km** o **50 km**.

Si dejas el selector **Distancia** sin valor, no se aplica el filtro por radio.

### Ejemplo: Sevilla, Santiponce y 5 km

Para buscar gasolineras de Santiponce que estén a menos de 5 km del centro aproximado de esa ciudad:

1. Selecciona **SEVILLA** como provincia.
2. Selecciona **Santiponce** como ciudad.
3. Elige **Desde la ciudad seleccionada**.
4. Elige **5 km**.

También puedes seleccionar un combustible. La lista mostrará solo gasolineras de Santiponce que tengan coordenadas válidas y cumplan el radio y los demás filtros.

## Cómo se determina el centro

### Desde mi ubicación

Al seleccionar una distancia, el navegador solicita permiso para compartir la ubicación. Si se concede, la aplicación mide el radio desde la posición recibida. La solicitud se realiza al activar este filtro, no al abrir la página.

La geolocalización necesita permiso del navegador y un contexto seguro, como `localhost` durante el desarrollo o HTTPS en la aplicación publicada. Si no se puede obtener la ubicación, aparece un aviso y el radio no se aplica. Puedes cambiar el centro a **Desde la ciudad seleccionada** para buscar sin la ubicación del dispositivo.

### Desde la ciudad seleccionada

La aplicación calcula un punto aproximado promediando las latitudes y longitudes de las gasolineras de la ciudad seleccionada. Si también has seleccionado provincia, solo usa las estaciones de esa provincia.

Este punto **no es el centro geográfico oficial del municipio**. Es una aproximación derivada de los datos disponibles y puede variar cuando cambian las gasolineras o sus coordenadas.

## Cómo se combinan los filtros

Los filtros se aplican conjuntamente. Por ejemplo, si seleccionas **Sevilla**, **Santiponce** y **5 km**, se muestran solo gasolineras que:

- pertenecen a la provincia de Sevilla;
- tienen Santiponce como municipio;
- están a 5 km o menos del centro elegido;
- y, si seleccionaste combustible, ofrecen ese combustible.

Por eso, elegir **Desde mi ubicación** mientras el dispositivo está lejos de Santiponce puede dejar la lista vacía. Para medir desde Santiponce sin depender de dónde está el dispositivo, elige **Desde la ciudad seleccionada**.

## Si no aparecen resultados

- Comprueba que la provincia y la ciudad sean las correctas.
- Prueba con un radio mayor o quita algún filtro.
- Si usas **Desde mi ubicación**, comprueba el permiso de ubicación o cambia a **Desde la ciudad seleccionada**.
- Las estaciones sin coordenadas válidas no pueden incluirse en una búsqueda por distancia.
- Si buscas desde una ciudad, selecciona primero la provincia para evitar ambigüedades con municipios que tengan el mismo nombre.
