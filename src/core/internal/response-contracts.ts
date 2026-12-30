/** Explicit response contract registry. Scope: documented/observed structural shape, not complete upstream schema. */
export type ResponseShape = 'document'|'document-search'|'document-batch'|'pi-document'|'pi-search'|'pi-batch'|'pi-issue'|'agency'|'agency-array'|'topic-array'|'topic-catalog'|'autocomplete'|'search-details'|'facet-count-map'|'pi-daily-facet-map'|'pi-type-facet-map'|'section-map'|'holiday-map'|'effective-date-map'|'issue-toc'|'image-map'|'notification'|'suggested-search'|'suggested-search-map'|'openapi'|'clippings'|'csv'|'rss';
const canonicalContracts = {
  'agencies.find':'agency', 'agencies.findMany':'agency-array', 'agencies.list':'agency-array', 'agencies.suggestions':'agency-array',
  'categoryCounts.documentTypeCsv':'csv', 'categoryCounts.pageCountCsv':'csv',
  'clippings.current':'clippings', 'documentation.fetchOpenApi':'openapi',
  'documents.autocomplete':'autocomplete',
  'documents.facets.agency':'facet-count-map', 'documents.facets.daily':'facet-count-map', 'documents.facets.monthly':'facet-count-map', 'documents.facets.quarterly':'facet-count-map', 'documents.facets.section':'facet-count-map', 'documents.facets.subtype':'facet-count-map', 'documents.facets.topic':'facet-count-map', 'documents.facets.type':'facet-count-map', 'documents.facets.weekly':'facet-count-map', 'documents.facets.yearly':'facet-count-map',
  'documents.find':'document', 'documents.findByCitation':'document-batch', 'documents.findCsv':'csv', 'documents.findMany':'document-batch', 'documents.findManyByCitation':'document-batch', 'documents.search':'document-search', 'documents.searchCsv':'csv', 'documents.searchDetails':'search-details', 'documents.searchRss':'rss',
  'effectiveDates.calculate':'effective-date-map', 'holidays.list':'holiday-map', 'images.find':'image-map', 'issues.current':'issue-toc', 'issues.find':'issue-toc',
  'publicInspection.availableOn':'pi-issue', 'publicInspection.current':'pi-issue', 'publicInspection.currentCsv':'csv',
  'publicInspection.facets.agencies':'facet-count-map', 'publicInspection.facets.agency':'facet-count-map', 'publicInspection.facets.type':'facet-count-map',
  'publicInspection.find':'pi-document', 'publicInspection.findMany':'pi-batch', 'publicInspection.issues.facets.daily':'pi-daily-facet-map', 'publicInspection.issues.facets.type':'pi-type-facet-map',
  'publicInspection.search':'pi-search', 'publicInspection.searchCsv':'csv', 'publicInspection.searchDetails':'search-details', 'publicInspection.searchRss':'rss',
  'sections.list':'section-map', 'siteNotifications.find':'notification', 'suggestedSearches.find':'suggested-search', 'suggestedSearches.list':'suggested-search-map', 'suggestedSearches.listBySections':'suggested-search-map', 'topics.list':'topic-catalog', 'topics.suggestions':'topic-array',
} as const satisfies Record<string, ResponseShape>;

export type CanonicalOperation = keyof typeof canonicalContracts;
const jsonpBases = [
  'agencies.find','agencies.findMany','agencies.list','agencies.suggestions','documentation.fetchOpenApi','documents.autocomplete',
  'documents.facets.agency','documents.facets.daily','documents.facets.monthly','documents.facets.quarterly','documents.facets.section','documents.facets.subtype','documents.facets.topic','documents.facets.type','documents.facets.weekly','documents.facets.yearly',
  'documents.find','documents.findByCitation','documents.findMany','documents.findManyByCitation','documents.search','documents.searchDetails',
  'effectiveDates.calculate','holidays.list','images.find','issues.current','issues.find',
  'publicInspection.availableOn','publicInspection.current','publicInspection.facets.agencies','publicInspection.facets.agency','publicInspection.facets.type','publicInspection.find','publicInspection.findMany','publicInspection.issues.facets.daily','publicInspection.issues.facets.type','publicInspection.search','publicInspection.searchDetails',
  'sections.list','siteNotifications.find','suggestedSearches.find','suggestedSearches.listBySections','suggestedSearches.list','topics.suggestions',
] as const satisfies readonly CanonicalOperation[];
export type OperationId = CanonicalOperation | `${typeof jsonpBases[number]}Jsonp`;
export interface ResponseContract { readonly operation: OperationId; readonly shape: ResponseShape; readonly format:'json'|'jsonp'|'csv'|'rss'; }
export const responseContracts: Readonly<Record<OperationId,ResponseContract>> = Object.freeze(Object.fromEntries([
  ...Object.entries(canonicalContracts).map(([operation,shape])=>[operation,Object.freeze({operation,shape,format:shape==='csv'||shape==='rss'?shape:'json'})]),
  ...jsonpBases.map(base=>{const operation=`${base}Jsonp`;return [operation,Object.freeze({operation,shape:canonicalContracts[base],format:'jsonp'})];}),
]) as Record<OperationId,ResponseContract>);
