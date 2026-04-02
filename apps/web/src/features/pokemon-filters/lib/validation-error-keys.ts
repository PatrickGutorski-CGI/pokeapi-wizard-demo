const SHARED_ZOD_MESSAGE_TO_ERROR_KEY: Record<string, string> = {
  "Select at least one filter criterion.": "errors.criteriaSelectAtLeastOne",
  "Filter name must be at least 2 characters.": "errors.filterNameMin",
  "Filter name must be at most 48 characters.": "errors.filterNameMax",
};

export function mapValidationMessageToErrorKey(
  message: string | undefined,
  fallbackKey: string,
): string {
  if (!message) {
    return fallbackKey;
  }

  return SHARED_ZOD_MESSAGE_TO_ERROR_KEY[message] ?? fallbackKey;
}
