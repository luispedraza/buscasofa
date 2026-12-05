describe('Búsqueda por distancia desde la ciudad seleccionada', () => {
  it('incluye municipios cercanos al activar el radio y vuelve a la ciudad al quitarlo', () => {
    cy.intercept('GET', '**/EstacionesTerrestres/**', {
      fixture: 'estaciones_distancia.json',
    });
    cy.visit('/lista', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.geolocation, 'getCurrentPosition').as('pedirUbicacion');
      },
    });

    cy.contains('.fuel-filters option', /^Provincia$/).parent().select('SEVILLA');
    cy.contains('.fuel-filters option', /^Ciudad$/).parent().select('Santiponce');
    const radio = '[aria-label="Distancia en kilómetros"]';
    cy.get('[aria-label="Centro de la distancia"]').should('have.value', 'city');

    function comprobarEstaciones(esperadas) {
      cy.get('.fuel-table tbody tr td:first-child').should(($celdas) => {
        const nombres = [...$celdas].map((celda) => celda.innerText.trim());
        expect(nombres).to.have.members(esperadas);
      });
    }

    comprobarEstaciones(['Estación del centro']);
    cy.get(radio).select('5');
    comprobarEstaciones(['Estación del centro', 'Estación vecina']);
    cy.get(radio).select('');
    comprobarEstaciones(['Estación del centro']);
    cy.get('@pedirUbicacion').should('not.have.been.called');
  });
});
