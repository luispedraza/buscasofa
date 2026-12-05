import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

const radio = '[aria-label="Distancia en kilómetros"]';

function comprobarEstaciones(esperadas) {
  cy.get('.fuel-table tbody tr td:first-child').should(($celdas) => {
    const nombres = [...$celdas].map((celda) => celda.innerText.trim());
    expect(nombres).to.have.members(esperadas);
  });
}

Given('que el buscador tiene estaciones en Santiponce, Camas y Sevilla', () => {
  cy.intercept('GET', '**/EstacionesTerrestres/**', {
    fixture: 'estaciones_distancia.json',
  });
  cy.visit('/lista', {
    onBeforeLoad(win) {
      cy.stub(win.navigator.geolocation, 'getCurrentPosition').as('pedirUbicacion');
    },
  });
});

When('selecciono la provincia {string} y el municipio {string}', (provincia, municipio) => {
  cy.contains('.fuel-filters option', /^Provincia$/).parent().select(provincia.toUpperCase());
  cy.contains('.fuel-filters option', /^Ciudad$/).parent().select(municipio);
});

Then('el centro de la búsqueda es el municipio seleccionado', () => {
  cy.get('[aria-label="Centro de la distancia"]').should('have.value', 'city');
});

Then('solo aparece {string}', (estacion) => {
  comprobarEstaciones([estacion]);
});

When('elijo un radio de {int} km', (kilometros) => {
  cy.get(radio).select(String(kilometros));
});

Then('aparecen únicamente {string} y {string}', (primera, segunda) => {
  comprobarEstaciones([primera, segunda]);
});

When('quito el filtro de distancia', () => {
  cy.get(radio).select('');
});

Then('la aplicación no ha solicitado mi ubicación', () => {
  cy.get('@pedirUbicacion').should('not.have.been.called');
});
