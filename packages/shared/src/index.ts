import { z } from "zod";

export const PokemonSizeSchema = z.enum(["small", "medium", "large"]);

export const FilterCriteriaSchema = z.object({
  type: z.string().trim().min(1).optional(),
  size: PokemonSizeSchema.optional(),
});

export const ValidatedFilterCriteriaSchema = FilterCriteriaSchema.refine(
  (criteria) => Boolean(criteria.type || criteria.size),
  {
    message: "Select at least one filter criterion.",
    path: ["type"],
  },
);

export const FilterNameSchema = z
  .string()
  .trim()
  .min(2, "Filter name must be at least 2 characters.")
  .max(48, "Filter name must be at most 48 characters.");

export const FilterDraftSchema = z.object({
  name: FilterNameSchema,
  criteria: ValidatedFilterCriteriaSchema,
});

export const SavedFilterSchema = z.object({
  id: z.string().min(1),
  name: FilterNameSchema,
  criteria: FilterCriteriaSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const SearchPokemonQuerySchema = z.object({
  type: z.string().trim().min(1).optional(),
  size: PokemonSizeSchema.optional(),
  cursor: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const PokemonListItemSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  displayName: z.string().min(1),
  imageUrl: z.url().nullable(),
  types: z.array(z.string().min(1)).min(1),
  heightDecimeters: z.number().int().nonnegative(),
  weightHectograms: z.number().int().nonnegative(),
  size: PokemonSizeSchema,
});

export const PokemonStatSchema = z.object({
  name: z.string().min(1),
  value: z.number().int().nonnegative(),
});

export const PokemonDetailsSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  displayName: z.string().min(1),
  imageUrl: z.url().nullable(),
  types: z.array(z.string().min(1)).min(1),
  size: PokemonSizeSchema,
  heightDecimeters: z.number().int().nonnegative(),
  weightHectograms: z.number().int().nonnegative(),
  abilities: z.array(z.string().min(1)),
  stats: z.array(PokemonStatSchema),
});

export const SearchPokemonResponseSchema = z.object({
  items: z.array(PokemonListItemSchema),
  cursor: z.number().int().min(0),
  nextCursor: z.number().int().min(0).nullable(),
  total: z.number().int().min(0),
  hasMore: z.boolean(),
});

export const PokemonTypesResponseSchema = z.object({
  types: z.array(z.string().min(1)),
});

export const ErrorResponseSchema = z.object({
  error: z.string().min(1),
});

export const SIZE_THRESHOLDS = {
  smallMax: 7,
  mediumMax: 14,
} as const;

export function sizeFromHeight(heightDecimeters: number): PokemonSize {
  if (heightDecimeters <= SIZE_THRESHOLDS.smallMax) {
    return "small";
  }

  if (heightDecimeters <= SIZE_THRESHOLDS.mediumMax) {
    return "medium";
  }

  return "large";
}

export type PokemonSize = z.infer<typeof PokemonSizeSchema>;
export type FilterCriteria = z.infer<typeof FilterCriteriaSchema>;
export type ValidatedFilterCriteria = z.infer<typeof ValidatedFilterCriteriaSchema>;
export type SavedFilter = z.infer<typeof SavedFilterSchema>;
export type SearchPokemonQuery = z.infer<typeof SearchPokemonQuerySchema>;
export type PokemonListItem = z.infer<typeof PokemonListItemSchema>;
export type PokemonDetails = z.infer<typeof PokemonDetailsSchema>;
export type SearchPokemonResponse = z.infer<typeof SearchPokemonResponseSchema>;
export type PokemonTypesResponse = z.infer<typeof PokemonTypesResponseSchema>;
