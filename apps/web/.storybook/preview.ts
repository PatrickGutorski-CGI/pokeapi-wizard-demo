import type { Preview } from "@storybook/react";
import { initialize, mswLoader } from "msw-storybook-addon";

import "../src/shared/i18n";
import "../src/app.css";

initialize({
  onUnhandledRequest: "bypass",
});

const preview: Preview = {
  loaders: [mswLoader],
  parameters: {
    options: {
      storySort: {
        order: [
          "Wizard",
          [
            "Pages",
            ["StepOneWizardPage", "StepTwoWizardPage"],
            "FilterBuilderForm",
            "SavedFilterSelector",
            "PokemonResultsList",
            "SelectedPokemonCard",
            "PokemonDetailsCard",
            "WizardNavigation",
          ],
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "centered",
  },
};

export default preview;
