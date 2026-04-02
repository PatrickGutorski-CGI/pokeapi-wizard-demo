import { SavedFilter } from "@pokemon-wizard/shared";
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
import { Label } from "@shared/ui/label";
import { Select } from "@shared/ui/select";

interface SavedFilterSelectorProps {
  savedFilters: SavedFilter[];
  selectedFilterId: string;
  validationError?: string;
  onSelectFilter: (filterId: string) => void;
  onReuseFilter: () => void;
  onCopyFilter: () => void;
}

export function SavedFilterSelector({
  savedFilters,
  selectedFilterId,
  validationError,
  onSelectFilter,
  onReuseFilter,
  onCopyFilter,
}: SavedFilterSelectorProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("wizard.savedFilters.title")}</CardTitle>
        <CardDescription>
          {t("wizard.savedFilters.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Label htmlFor="saved-filter">{t("wizard.savedFilters.label")}</Label>
        <Select
          id="saved-filter"
          value={selectedFilterId}
          onChange={(event) => onSelectFilter(event.target.value)}
        >
          <option value="">{t("wizard.savedFilters.placeholder")}</option>
          {savedFilters.map((filter) => (
            <option key={filter.id} value={filter.id}>
              {filter.name}
            </option>
          ))}
        </Select>
        {validationError ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {validationError}
          </p>
        ) : null}
      </CardContent>
      <CardFooter>
        <Button
          variant="outline"
          onClick={onReuseFilter}
          disabled={!selectedFilterId || savedFilters.length === 0}
        >
          {t("actions.reuseSelected")}
        </Button>
        <Button
          variant="outline"
          onClick={onCopyFilter}
          disabled={!selectedFilterId || savedFilters.length === 0}
        >
          {t("actions.copyToNew")}
        </Button>
      </CardFooter>
    </Card>
  );
}
