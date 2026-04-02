import type {
  PokemonDetails,
  PokemonTypesResponse,
  SearchPokemonResponse,
} from "@pokemon-wizard/shared";

let typesPayload: PokemonTypesResponse;
let pokemonSearchPayload: SearchPokemonResponse;
let pokemonSearchEmptyPayload: SearchPokemonResponse;
let pokemonDetailsPayload: PokemonDetails;

function setupWizardApiMocks() {
  cy.intercept("GET", "**/api/types", {
    statusCode: 200,
    body: typesPayload,
  }).as("getTypes");

  cy.intercept("GET", /\/api\/pokemon(\?.*)?$/, (req) => {
    if (req.query.type === "electric") {
      req.reply({
        statusCode: 200,
        body: pokemonSearchPayload,
      });
      return;
    }

    req.reply({
      statusCode: 200,
      body: pokemonSearchEmptyPayload,
    });
  }).as("getPokemonSearch");

  cy.intercept("GET", "**/api/pokemon/pikachu", {
    statusCode: 200,
    body: pokemonDetailsPayload,
  }).as("getPokemonDetails");
}

describe("Wizard workflow", () => {
  before(() => {
    cy.fixture("intercepts/types.json").then((payload) => {
      typesPayload = payload as PokemonTypesResponse;
    });
    cy.fixture("intercepts/pokemon-search-electric.json").then((payload) => {
      pokemonSearchPayload = payload as SearchPokemonResponse;
    });
    cy.fixture("intercepts/pokemon-search-empty.json").then((payload) => {
      pokemonSearchEmptyPayload = payload as SearchPokemonResponse;
    });
    cy.fixture("intercepts/pokemon-details-pikachu.json").then((payload) => {
      pokemonDetailsPayload = payload as PokemonDetails;
    });
  });

  beforeEach(() => {
    setupWizardApiMocks();
  });

  it("completes step 1 -> step 2 -> back using mocked api responses", () => {
    cy.visit("/wizard/step-1");
    cy.wait("@getTypes");

    cy.url().should("include", "/wizard/step-1");
    cy.contains("Step 1: Filter Builder").should("be.visible");

    cy.get("#filter-type").select("electric");
    cy.wait("@getPokemonSearch");

    cy.contains("button", "Pikachu").click();
    cy.contains("No Pokemon selected yet.").should("not.exist");
    cy.contains("button", "Next Step").should("be.enabled").click();

    cy.url().should("include", "/wizard/step-2");
    cy.wait("@getPokemonDetails");

    cy.contains("Step 2: Pokemon Details").should("be.visible");
    cy.contains("Pikachu").should("be.visible");
    cy.contains("electric | small").should("be.visible");
    cy.contains("Height: 4 dm | Weight: 60 hg").should("be.visible");

    cy.contains("button", "Back").click();
    cy.url().should("include", "/wizard/step-1");
    cy.contains("Step 1: Filter Builder").should("be.visible");
  });

  it("redirects direct /wizard/step-2 access to /wizard/step-1 when nothing is selected", () => {
    cy.visit("/wizard/step-2");

    cy.url().should("include", "/wizard/step-1");
    cy.contains("Step 1: Filter Builder").should("be.visible");
    cy.wait("@getTypes");
  });
});
