import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";

import { getSelectedPokemonName } from "@features/wizard-flow";

import { RootLayout } from "./routes/root-layout";
import { WizardStepOneRoute } from "./routes/wizard-step-1-route";
import { WizardStepTwoRoute } from "./routes/wizard-step-2-route";

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/wizard/step-1" });
  },
});

const stepOneRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/wizard/step-1",
  component: WizardStepOneRoute,
});

const stepTwoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/wizard/step-2",
  beforeLoad: () => {
    if (!getSelectedPokemonName()) {
      throw redirect({ to: "/wizard/step-1" });
    }
  },
  component: WizardStepTwoRoute,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  stepOneRoute,
  stepTwoRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
