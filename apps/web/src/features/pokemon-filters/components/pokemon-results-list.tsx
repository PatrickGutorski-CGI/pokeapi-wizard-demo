import { PokemonListItem } from "@pokemon-wizard/shared";
import { useTranslation } from "react-i18next";

import { Button } from "@shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@shared/ui/card";
import { cn } from "@shared/lib/utils";

interface PokemonResultsListProps {
  items: PokemonListItem[];
  selectedPokemonName: string | null;
  isInitialLoading: boolean;
  isPageFetching: boolean;
  error?: string;
  cursor: number;
  hasMore: boolean;
  onSelect: (name: string) => void;
  onPreviousPage: () => void;
  onNextPage: () => void;
  className?: string;
}

export function PokemonResultsList({
  items,
  selectedPokemonName,
  isInitialLoading,
  isPageFetching,
  error,
  cursor,
  hasMore,
  onSelect,
  onPreviousPage,
  onNextPage,
  className,
}: PokemonResultsListProps) {
  const { t } = useTranslation();
  const showSkeleton = isInitialLoading || isPageFetching;

  return (
    <Card className={cn("lg:min-h-0 lg:overflow-hidden", className)}>
      <CardHeader>
        <CardTitle>{t("wizard.results.title")}</CardTitle>
        <CardDescription>{t("wizard.results.description")}</CardDescription>
      </CardHeader>
      <CardContent className="min-h-72 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        {!showSkeleton && !error && items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("wizard.results.empty")}
          </p>
        ) : null}
        {showSkeleton ? (
          <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                data-testid="pokemon-result-skeleton"
                className="rounded-md border border-border/80 bg-muted/35 p-3"
              >
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-3 w-full animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((pokemon) => {
              const isSelected = selectedPokemonName === pokemon.name;

              return (
                <button
                  key={pokemon.name}
                  type="button"
                  onClick={() => onSelect(pokemon.name)}
                  className={cn(
                    "rounded-md border p-3 text-left transition-colors",
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50",
                  )}
                >
                  <p className="font-semibold">{pokemon.displayName}</p>
                  <p className="text-xs text-muted-foreground">
                    {pokemon.types.join(", ")} | {t(`sizes.${pokemon.size}`)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-between">
        <Button
          variant="outline"
          onClick={onPreviousPage}
          disabled={cursor === 0 || showSkeleton}
        >
          {t("actions.previous")}
        </Button>
        <Button
          variant="outline"
          onClick={onNextPage}
          disabled={!hasMore || showSkeleton}
        >
          {t("actions.next")}
        </Button>
      </CardFooter>
    </Card>
  );
}
