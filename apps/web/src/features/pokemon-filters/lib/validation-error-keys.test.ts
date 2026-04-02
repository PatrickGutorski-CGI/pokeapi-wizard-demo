import { describe, expect, it } from "vitest";

import { mapValidationMessageToErrorKey } from "./validation-error-keys";

describe("mapValidationMessageToErrorKey", () => {
  it("maps known shared schema messages to translation keys", () => {
    expect(
      mapValidationMessageToErrorKey(
        "Select at least one filter criterion.",
        "errors.invalidCriteria",
      ),
    ).toBe("errors.criteriaSelectAtLeastOne");
  });

  it("falls back to default key for unknown schema messages", () => {
    expect(
      mapValidationMessageToErrorKey(
        "Unexpected schema text",
        "errors.invalidFilter",
      ),
    ).toBe("errors.invalidFilter");
  });
});
