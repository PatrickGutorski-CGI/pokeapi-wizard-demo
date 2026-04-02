import { ReactNode, useEffect, useMemo } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

import { StepTwoWizardPage } from "@features/pokemon-details";
import { StepOneWizardPage } from "@features/pokemon-filters";
import {
  useWizardFlowStore,
} from "@features/wizard-flow";
import { usePokemonFiltersStore } from "@features/pokemon-filters/store/pokemon-filters-store";

const PERSIST_KEY = "pokemon-wizard-store";

type WizardStoryHarnessProps = {
  initialPath: "/wizard/step-1" | "/wizard/step-2";
  stepOneElement?: ReactNode;
  stepTwoElement?: ReactNode;
};

type StoryStateOptions = {
  selectedPokemonName?: string | null;
};

export function prepareWizardStoryState(options?: StoryStateOptions) {
  useWizardFlowStore.getState().resetAll();
  usePokemonFiltersStore.getState().resetAll();

  if (typeof window !== "undefined") {
    window.localStorage.removeItem(PERSIST_KEY);
  }

  if (options?.selectedPokemonName) {
    useWizardFlowStore
      .getState()
      .setSelectedPokemonName(options.selectedPokemonName);
  }
}

export function WizardStoryHarness({
  initialPath,
  stepOneElement = <StepOneWizardPage />,
  stepTwoElement = <StepTwoWizardPage />,
}: WizardStoryHarnessProps) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: 0,
            refetchOnWindowFocus: false,
          },
        },
      }),
    [],
  );

  useEffect(() => () => queryClient.clear(), [queryClient]);

  const router = useMemo(() => {
    const rootRoute = createRootRoute({
      component: Outlet,
    });

    const stepOneRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/wizard/step-1",
      component: () => stepOneElement,
    });

    const stepTwoRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/wizard/step-2",
      component: () => stepTwoElement,
    });

    return createRouter({
      routeTree: rootRoute.addChildren([stepOneRoute, stepTwoRoute]),
      history: createMemoryHistory({
        initialEntries: [initialPath],
      }),
      defaultPreload: "intent",
    });
  }, [initialPath, stepOneElement, stepTwoElement]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router as never} />
    </QueryClientProvider>
  );
}
