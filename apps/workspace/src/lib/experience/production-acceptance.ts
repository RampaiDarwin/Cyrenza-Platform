import {
  productionApi,
  type ProductionDeliverable,
  type ProductionMetrics,
  type ProductionVersionDetail,
  type ProductionVersionList,
} from '@/lib/api/production';

export interface ProductionDeliverableExperience {
  deliverable: ProductionDeliverable;
  versions: ProductionVersionList;
}

export interface ProductionAcceptanceExperience {
  version: ProductionVersionDetail;
  metrics: ProductionMetrics;
}

export async function loadProductionDeliverable(
  dealId: string,
  deliverableId: string,
): Promise<ProductionDeliverableExperience> {
  const [deliverable, versions] = await Promise.all([
    productionApi.getDeliverable(dealId, deliverableId),
    productionApi.listVersions(dealId, deliverableId),
  ]);
  return { deliverable, versions };
}

export async function loadProductionAcceptance(
  dealId: string,
  deliverableId: string,
  versionId: string,
): Promise<ProductionAcceptanceExperience> {
  const [version, metrics] = await Promise.all([
    productionApi.getVersion(dealId, deliverableId, versionId),
    productionApi.getMetrics(dealId, deliverableId, versionId),
  ]);
  return { version, metrics };
}
