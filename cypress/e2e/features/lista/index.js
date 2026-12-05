/// <reference types="Cypress" />
import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

const PAGE_SIZE = 20; // el mismo valor que PAGE_SIZE en FuelTable.tsx

// Datos de cada combustible: campo del JSON y nº de columna en la tabla
const COMBUSTIBLES = {
  'Gasóleo A': { campo: 'Precio Gasoleo A', columna: 4 },
  'Gasolina 95 E5': { campo: 'Precio Gasolina 95 E5', columna: 5 },
};

const num = (texto) => parseFloat(String(texto).replace(',', '.'));
const precios = ($tds) => [...$tds].map((td) => num(td.innerText));

const extremos = (campo) =>
  cy.fixture('fuel_data.json').then((data) => {
    const valores = data.ListaEESSPrecio
      .map((s) => num(s[campo] || ''))
      .filter((n) => !isNaN(n));
    return { min: Math.min(...valores), max: Math.max(...valores) };
  });

const columnaOrdenada = (columna, orden) =>
  cy.get(`table.fuel-table tbody tr td:nth-child(${columna})`).should(($tds) => {
    const p = precios($tds);
    expect(p).to.have.length(PAGE_SIZE);
    const esperado = [...p].sort((a, b) => (orden === 'asc' ? a - b : b - a));
    expect(p, `precios en orden ${orden}`).to.deep.equal(esperado);
  });

const primeraFila = (columna, valor) =>
  cy
    .get(`table.fuel-table tbody tr td:nth-child(${columna})`)
    .first()
    .should(($td) => {
      expect(num($td.text()), 'precio de la primera fila').to.equal(valor);
    });

Given('el usuario navega a la lista de gasolineras', () => {
  cy.intercept('GET', '**/EstacionesTerrestres/**', {
    fixture: 'fuel_data.json',
  }).as('getFuelPrices');
  cy.visit('/lista');
  cy.wait('@getFuelPrices');
  cy.get('table.fuel-table tbody tr').should('have.length', PAGE_SIZE);
});

Then('debería ver la tabla con {int} filas', (n) => {
  cy.get('table.fuel-table tbody tr').should('have.length', n);
});

Then('debería ver el texto de paginación {string}', (texto) => {
  cy.get('.pagination span').should('contain', texto);
});

When('pulsa el botón de página siguiente', () => {
  cy.get('.pagination button').eq(2).click(); // ">"
});

When('selecciona la provincia {string}', (provincia) => {
  cy.get('.fuel-filters select').eq(0).select(provincia);
});

Then('el número de páginas debería corresponder a las gasolineras de {string}', (provincia) => {
  cy.fixture('fuel_data.json').then((data) => {
    const total = data.ListaEESSPrecio.filter((s) => s.Provincia === provincia).length;
    const paginas = Math.ceil(total / PAGE_SIZE);
    cy.get('.pagination span').should('contain', `Página 1 de ${paginas}`);
  });
});

When('pulsa el botón de ordenar por {string}', (combustible) => {
  cy.contains('button.sortable', combustible).click();
});

Then('la columna {string} debería estar en orden ascendente', (combustible) => {
  cy.contains('button.sortable', combustible).should('contain', '▲');
  columnaOrdenada(COMBUSTIBLES[combustible].columna, 'asc');
});

Then('la columna {string} debería estar en orden descendente', (combustible) => {
  cy.contains('button.sortable', combustible).should('contain', '▼');
  columnaOrdenada(COMBUSTIBLES[combustible].columna, 'desc');
});

Then('la primera fila debería tener el precio más bajo de {string}', (combustible) => {
  const { campo, columna } = COMBUSTIBLES[combustible];
  extremos(campo).then(({ min }) => primeraFila(columna, min));
});

Then('la primera fila debería tener el precio más alto de {string}', (combustible) => {
  const { campo, columna } = COMBUSTIBLES[combustible];
  extremos(campo).then(({ max }) => primeraFila(columna, max));
});
