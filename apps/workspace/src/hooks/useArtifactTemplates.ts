/**
 * Artifact Templates React Query hooks (v4 April 2026).
 *
 * Enterprise document templates applied by the backend when generating
 * DOCX / XLSX / PDF artifacts. Managed from the admin panel.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { artifactTemplatesApi } from '@/lib/api/artifactTemplates';
import type {
  ArtifactTemplate,
  ArtifactTemplateCreateRequest,
  ArtifactTemplateFormat,
} from '@/lib/api/artifactTemplates';

export const artifactTemplateKeys = {
  all: ['artifact-templates'] as const,
  list: (format?: ArtifactTemplateFormat) =>
    [...artifactTemplateKeys.all, 'list', format ?? 'all'] as const,
};

/**
 * List artifact templates (optionally filtered by format).
 */
export function useArtifactTemplates(format?: ArtifactTemplateFormat) {
  return useQuery({
    queryKey: artifactTemplateKeys.list(format),
    queryFn: (): Promise<ArtifactTemplate[]> => artifactTemplatesApi.list(format),
    staleTime: 60_000,
  });
}

/**
 * Create a new artifact template.
 */
export function useCreateArtifactTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ArtifactTemplateCreateRequest) =>
      artifactTemplatesApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artifactTemplateKeys.all });
    },
  });
}

/**
 * Delete an artifact template.
 */
export function useDeleteArtifactTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => artifactTemplatesApi.delete(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artifactTemplateKeys.all });
    },
  });
}
