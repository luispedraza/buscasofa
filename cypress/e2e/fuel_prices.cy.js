describe('Visualización de precios de combustibles en gasolineras españolas', () => {
  beforeEach(() => {
    cy.visit('/lista');
  });

  it('El usuario ve el componente de precios de combustibles', () => {
    cy.contains('Precios de combustibles').should('exist');
  });

  it('La aplicación muestra una tabla con los precios de varias gasolineras', () => {
    cy.intercept('GET', '**/EstacionesTerrestres/**').as('getFuelPrices');
    cy.visit('/');
    cy.wait('@getFuelPrices');
    cy.get('table').should('exist');
    cy.get('tbody tr').should('have.length.greaterThan', 0);
  });

  it('La aplicación muestra un mensaje de error si la API falla', () => {
    cy.intercept('GET', '**/EstacionesTerrestres/**', { statusCode: 500 }).as('getFuelPricesError');
    cy.visit('/');
    cy.wait('@getFuelPricesError');
    cy.contains('Error').should('exist');
  });

  it('El usuario puede ver el nombre, dirección, municipio y precios de cada gasolinera', () => {
    cy.intercept('GET', '**/EstacionesTerrestres/**').as('getFuelPrices');
    cy.visit('/');
    cy.wait('@getFuelPrices');
    cy.get('tbody tr').first().within(() => {
      cy.get('td').eq(0).should('not.be.empty'); // Nombre
      cy.get('td').eq(1).should('not.be.empty'); // Dirección
      cy.get('td').eq(2).should('not.be.empty'); // Municipio
      cy.get('td').eq(3).should('not.be.empty'); // Gasóleo A
      cy.get('td').eq(4).should('not.be.empty'); // Gasolina 95 E5
    });
  });

  it('El usuario ve un mensaje de "Cargando precios..." mientras se descargan los datos', () => {
    cy.intercept('GET', '**/EstacionesTerrestres/**', (req) => {
      // Simula un retraso en la respuesta
      req.on('response', (res) => {
        res.setDelay(1000);
      });
    }).as('getFuelPrices');
    cy.visit('/');
    cy.contains('Cargando...').should('exist');
    cy.wait('@getFuelPrices');
  });
});

describe('Búsqueda de gasolineras por distancia', () => {
  it('combina el radio con los filtros de provincia, ciudad y combustible', () => {
    const nearbyStation = {
      IDEESS: 'nearby',
      'Rótulo': 'Gasolinera cercana',
      'Dirección': 'Calle 1',
      Provincia: 'ALBACETE',
      Municipio: 'Abengibre',
      'Latitud': '39,211417',
      'Longitud (WGS84)': '-1,539167',
      'Precio Gasoleo A': '1,339',
      'Precio Gasolina 95 E5': '1,399',
    };
    const distantStation = {
      ...nearbyStation,
      IDEESS: 'distant',
      'Rótulo': 'Gasolinera lejana',
      'Latitud': '40,000000',
      'Longitud (WGS84)': '-3,000000',
    };

    cy.intercept('GET', '**/EstacionesTerrestres/**', {
      body: { ListaEESSPrecio: [nearbyStation, distantStation] },
    }).as('getFuelPrices');
    cy.visit('/lista', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.geolocation, 'getCurrentPosition').callsFake(callback => {
          callback({
            coords: { latitude: 39.211417, longitude: -1.539167 },
          });
        });
      },
    });
    cy.wait('@getFuelPrices');

    cy.get('.fuel-filters select').eq(0).select('ALBACETE');
    cy.get('.fuel-filters select').eq(1).select('Abengibre');
    cy.get('.fuel-filters select').eq(2).select('Precio Gasoleo A');
    cy.get('[aria-label="Distancia en kilómetros"]').select('5');

    cy.get('tbody tr').should('have.length', 1);
    cy.contains('td', 'Gasolinera cercana').should('exist');
    cy.contains('td', 'Gasolinera lejana').should('not.exist');
  });

  it('permite medir la distancia desde la ciudad seleccionada sin usar la ubicación del dispositivo', () => {
    const nearbyStations = [1, 2, 3].map(index => ({
      IDEESS: `nearby-${index}`,
      'Rótulo': `Gasolinera cercana ${index}`,
      'Dirección': 'Calle 1',
      Provincia: 'SEVILLA',
      Municipio: 'Santiponce',
      'Latitud': '37,435000',
      'Longitud (WGS84)': '-6,045000',
      'Precio Gasoleo A': '1,339',
      'Precio Gasolina 95 E5': '1,399',
    }));
    const distantStation = {
      ...nearbyStations[0],
      IDEESS: 'distant',
      'Rótulo': 'Gasolinera lejana',
      'Longitud (WGS84)': '-5,900000',
    };

    cy.intercept('GET', '**/EstacionesTerrestres/**', {
      body: { ListaEESSPrecio: [...nearbyStations, distantStation] },
    }).as('getFuelPrices');
    cy.visit('/lista', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.geolocation, 'getCurrentPosition').as('getCurrentPosition');
      },
    });
    cy.wait('@getFuelPrices');

    cy.get('.fuel-filters select').eq(0).select('SEVILLA');
    cy.get('.fuel-filters select').eq(1).select('Santiponce');
    cy.get('[aria-label="Centro de la distancia"]').select('city');
    cy.get('[aria-label="Distancia en kilómetros"]').select('5');

    cy.get('tbody tr').should('have.length', 3);
    cy.contains('td', 'Gasolinera lejana').should('not.exist');
    cy.get('@getCurrentPosition').should('not.have.been.called');
  });
});