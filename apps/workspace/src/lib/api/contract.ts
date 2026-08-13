import type { components, operations } from './generated/cyrenza-openapi';

/**
 * Canonical backend contract helpers.
 *
 * Do not recreate backend response shapes in feature clients. Alias the
 * generated OpenAPI schema or operation here so contract drift is detected by
 * TypeScript and CI.
 */
export type ApiSchema<Name extends keyof components['schemas']> =
  components['schemas'][Name];

export type ApiOperation<Name extends keyof operations> = operations[Name];
