Feature: Tabla de precios

  Scenario: El usuario navega por las páginas de la tabla
    Given el usuario navega a la lista de gasolineras
    Then debería ver la tabla con 20 filas
    And debería ver el texto de paginación "Página 1 de"
    When pulsa el botón de página siguiente
    Then debería ver el texto de paginación "Página 2 de"

  Scenario: El usuario filtra las gasolineras por provincia
    Given el usuario navega a la lista de gasolineras
    When selecciona la provincia "MURCIA"
    Then el número de páginas debería corresponder a las gasolineras de "MURCIA"

  Scenario: La tabla se muestra ordenada por Gasóleo A al cargar
    Given el usuario navega a la lista de gasolineras
    Then la columna "Gasóleo A" debería estar en orden ascendente
    And la primera fila debería tener el precio más bajo de "Gasóleo A"

  Scenario: El usuario invierte el orden de Gasóleo A
    Given el usuario navega a la lista de gasolineras
    When pulsa el botón de ordenar por "Gasóleo A"
    Then la columna "Gasóleo A" debería estar en orden descendente
    And la primera fila debería tener el precio más alto de "Gasóleo A"

  Scenario: El usuario ordena por Gasolina 95 E5
    Given el usuario navega a la lista de gasolineras
    When pulsa el botón de ordenar por "Gasolina 95 E5"
    Then la columna "Gasolina 95 E5" debería estar en orden ascendente
    And la primera fila debería tener el precio más bajo de "Gasolina 95 E5"