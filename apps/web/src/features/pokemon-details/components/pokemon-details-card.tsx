import { PokemonDetails } from "@pokemon-wizard/shared";
import { useTranslation } from "react-i18next";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shared/ui/card";

interface PokemonDetailsCardProps {
  pokemon: PokemonDetails | null;
  isLoading: boolean;
  error?: string;
}

export function PokemonDetailsCard({
  pokemon,
  isLoading,
  error,
}: PokemonDetailsCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("wizard.step2.title")}</CardTitle>
        <CardDescription>{t("wizard.step2.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">
            {t("wizard.step2.loading")}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        {!isLoading && !error && pokemon ? (
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              {pokemon.imageUrl ? (
                <img
                  src={pokemon.imageUrl}
                  alt={pokemon.displayName}
                  className="h-24 w-24 rounded-md border border-border bg-muted object-contain"
                />
              ) : null}
              <div>
                <p className="text-xl font-semibold">{pokemon.displayName}</p>
                <p className="text-sm text-muted-foreground">
                  {pokemon.types.join(", ")} | {t(`sizes.${pokemon.size}`)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("wizard.step2.heightWeight", {
                    height: pokemon.heightDecimeters,
                    weight: pokemon.weightHectograms,
                  })}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold">
                {t("wizard.step2.abilities")}
              </p>
              <p className="text-sm text-muted-foreground">
                {pokemon.abilities.join(", ")}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold">
                {t("wizard.step2.baseStats")}
              </p>
              <ul className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
                {pokemon.stats.map((stat) => (
                  <li key={stat.name}>
                    {stat.name}: {stat.value}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
