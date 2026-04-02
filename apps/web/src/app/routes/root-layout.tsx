import { Outlet, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { cn } from "@shared/lib/utils";

export function RootLayout() {
  const { t } = useTranslation();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const currentStep = pathname.startsWith("/wizard/step-1")
    ? 1
    : pathname.startsWith("/wizard/step-2")
      ? 2
      : null;

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl p-4 sm:p-8">
      <header className="mb-6 border-b border-border pb-4">
        <h1 className="text-2xl font-semibold">{t("layout.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("layout.subtitle")}</p>
        {currentStep ? (
          <nav aria-label={t("layout.wizardSteps")} className="mt-4">
            <ol className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 p-1">
              <li>
                <span
                  aria-current={currentStep === 1 ? "step" : undefined}
                  className={cn(
                    "inline-flex rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    currentStep === 1
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground",
                  )}
                >
                  {t("layout.step1")}
                </span>
              </li>
              <li>
                <span
                  aria-current={currentStep === 2 ? "step" : undefined}
                  className={cn(
                    "inline-flex rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    currentStep === 2
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground",
                  )}
                >
                  {t("layout.step2")}
                </span>
              </li>
            </ol>
          </nav>
        ) : null}
      </header>
      <Outlet />
    </main>
  );
}
