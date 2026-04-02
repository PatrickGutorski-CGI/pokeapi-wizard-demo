import { FilterCriteria, PokemonSize } from "@pokemon-wizard/shared";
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
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";
import { Select } from "@shared/ui/select";

interface FilterBuilderFormProps {
  filterName: string;
  criteria: FilterCriteria;
  types: string[];
  canSave: boolean;
  validationError?: string;
  onFilterNameChange: (value: string) => void;
  onTypeChange: (value?: string) => void;
  onSizeChange: (value?: PokemonSize) => void;
  onSaveNew: () => void;
  onResetCurrentFilter: () => void;
}

const SIZE_OPTIONS: Array<{ value: PokemonSize; labelKey: string }> = [
  { value: "small", labelKey: "sizes.smallWithRange" },
  { value: "medium", labelKey: "sizes.mediumWithRange" },
  { value: "large", labelKey: "sizes.largeWithRange" },
];

export function FilterBuilderForm({
  filterName,
  criteria,
  types,
  canSave,
  validationError,
  onFilterNameChange,
  onTypeChange,
  onSizeChange,
  onSaveNew,
  onResetCurrentFilter,
}: FilterBuilderFormProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("wizard.filterBuilder.title")}</CardTitle>
        <CardDescription>
          {t("wizard.filterBuilder.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="filter-name">
              {t("wizard.filterBuilder.filterName")}
            </Label>
            <Input
              id="filter-name"
              value={filterName}
              onChange={(event) => onFilterNameChange(event.target.value)}
              placeholder={t("wizard.filterBuilder.filterNamePlaceholder")}
            />
          </div>
          <div>
            <Label htmlFor="filter-type">
              {t("wizard.filterBuilder.type")}
            </Label>
            <Select
              id="filter-type"
              value={criteria.type ?? ""}
              onChange={(event) =>
                onTypeChange(event.target.value || undefined)
              }
            >
              <option value="">
                {t("wizard.filterBuilder.typePlaceholder")}
              </option>
              {types.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="filter-size">
              {t("wizard.filterBuilder.size")}
            </Label>
            <Select
              id="filter-size"
              value={criteria.size ?? ""}
              onChange={(event) =>
                onSizeChange((event.target.value as PokemonSize) || undefined)
              }
            >
              <option value="">
                {t("wizard.filterBuilder.sizePlaceholder")}
              </option>
              {SIZE_OPTIONS.map((sizeOption) => (
                <option key={sizeOption.value} value={sizeOption.value}>
                  {t(sizeOption.labelKey)}
                </option>
              ))}
            </Select>
          </div>
        </div>
        {validationError ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {validationError}
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="justify-between">
        <Button variant="outline" onClick={onResetCurrentFilter}>
          {t("actions.resetCurrentFilter")}
        </Button>
        <Button variant="secondary" onClick={onSaveNew} disabled={!canSave}>
          {t("actions.saveNewFilter")}
        </Button>
      </CardFooter>
    </Card>
  );
}
