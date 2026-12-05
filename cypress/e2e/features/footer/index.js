import { Given, Then } from '@badeball/cypress-cucumber-preprocessor';

Given('que abro la página de inicio de BuscaSofa', () => {
  cy.intercept('GET', '**/EstacionesTerrestres/**', {
    body: { ListaEESSPrecio: [] },
  });
  cy.visit('/');
});

Then('el pie de página muestra a los siguientes integrantes:', (tabla) => {
  const esperados = tabla.raw().map(([nombre]) => nombre);
  cy.get('footer').within(() => {
    cy.get('li').should(($miembros) => {
      const nombres = [...$miembros].map((miembro) => miembro.innerText.trim());
      expect(nombres).to.have.members(esperados);
      for (const miembro of $miembros) {
        expect(miembro).to.be.visible;
      }
    });
  });
});
