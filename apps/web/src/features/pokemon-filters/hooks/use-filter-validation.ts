import {
  FilterCriteria,
  FilterDraftSchema,
  ValidatedFilterCriteriaSchema,
} from "@pokemon-wizard/shared";

import { mapValidationMessageToErrorKey } from "../lib/validation-error-keys";

export interface ValidationResult {
  valid: boolean;
  errorKey?: string;
}

export function useFilterValidation() {
  function validateCriteria(criteria: FilterCriteria): ValidationResult {
    const parsed = ValidatedFilterCriteriaSchema.safeParse(criteria);

    if (!parsed.success) {
      return {
        valid: false,
        errorKey: mapValidationMessageToErrorKey(
          parsed.error.issues[0]?.message,
          "errors.invalidCriteria",
        ),
      };
    }

    return { valid: true };
  }

  function validateFilterDraft(
    name: string,
    criteria: FilterCriteria,
  ): ValidationResult {
    const parsed = FilterDraftSchema.safeParse({ name, criteria });

    if (!parsed.success) {
      return {
        valid: false,
        errorKey: mapValidationMessageToErrorKey(
          parsed.error.issues[0]?.message,
          "errors.invalidFilter",
        ),
      };
    }

    return { valid: true };
  }

  return {
    validateCriteria,
    validateFilterDraft,
  };
}
