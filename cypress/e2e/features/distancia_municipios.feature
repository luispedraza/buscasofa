# language: es
Característica: Búsqueda de gasolineras por distancia desde un municipio

  Escenario: Ampliar la búsqueda a 5 km y volver al municipio
    Dado que el buscador tiene estaciones en Santiponce, Camas y Sevilla
    Cuando selecciono la provincia "Sevilla" y el municipio "Santiponce"
    Entonces el centro de la búsqueda es el municipio seleccionado
    Y solo aparece "Estación del centro"
    Cuando elijo un radio de 5 km
    Entonces aparecen únicamente "Estación del centro" y "Estación vecina"
    Cuando quito el filtro de distancia
    Entonces solo aparece "Estación del centro"
    Y la aplicación no ha solicitado mi ubicación
