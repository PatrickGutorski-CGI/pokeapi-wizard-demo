import { PokemonListItem } from "@pokemon-wizard/shared";
import { useTranslation } from "react-i18next";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shared/ui/card";

interface SelectedPokemonCardProps {
  selectedPokemon: {
    displayName: PokemonListItem["displayName"];
    types: PokemonListItem["types"];
    size?: PokemonListItem["size"];
  } | null;
}

export function SelectedPokemonCard({
  selectedPokemon,
}: SelectedPokemonCardProps) {
  const { t } = useTranslation();
  const selectedTypes = selectedPokemon?.types ?? [];

  return (
    <Card className="gap-2 p-3">
      <CardHeader className="space-y-0.5">
        <CardTitle className="text-sm">
          {t("wizard.selectedPokemon.title")}
        </CardTitle>
        <CardDescription className="text-xs">
          {t("wizard.selectedPokemon.description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-1">
        {selectedPokemon ? (
          <div className="space-y-0.5">
            <p className="text-sm font-semibold">
              {selectedPokemon.displayName}
            </p>
            {selectedTypes.length > 0 || selectedPokemon.size ? (
              <p className="text-xs text-muted-foreground">
                {selectedTypes.length > 0
                  ? selectedTypes.join(", ")
                  : t("wizard.selectedPokemon.unknown")}{" "}
                |{" "}
                {selectedPokemon.size
                  ? t(`sizes.${selectedPokemon.size}`)
                  : t("wizard.selectedPokemon.unknown")}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            {t("wizard.selectedPokemon.empty")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
