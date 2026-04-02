import { Button } from "@shared/ui/button";
import { useTranslation } from "react-i18next";

interface WizardNavigationProps {
  canGoNext: boolean;
  validationError?: string;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  showBack?: boolean;
  showNext?: boolean;
}

export function WizardNavigation({
  canGoNext,
  validationError,
  onBack,
  onNext,
  nextLabel,
  showBack = true,
  showNext = true,
}: WizardNavigationProps) {
  const { t } = useTranslation();
  const resolvedNextLabel = nextLabel ?? t("actions.nextStep");

  return (
    <div className="rounded-md border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        {showBack ? (
          <Button variant="outline" onClick={onBack} disabled={!onBack}>
            {t("actions.back")}
          </Button>
        ) : (
          <span />
        )}
        {showNext ? (
          <Button onClick={onNext} disabled={!canGoNext || !onNext}>
            {resolvedNextLabel}
          </Button>
        ) : (
          <span />
        )}
      </div>
      {validationError ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {validationError}
        </p>
      ) : null}
    </div>
  );
}
