/** Explicit raw escape. Same client transport, validated request serializers, no extra round trip. */
import type * as Q from "./request/types";
import {FederalRegisterClient} from "./core/client";
import {bindRawRuntime} from "./core/internal/runtime";
import {RequestValidationError} from "./request/validation";
export type RawCall =
  | readonly [operation: "agencies.find", params: Q.AgencyFindParams]
  | readonly [operation: "agencies.findJsonp", params: Q.AgencyFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "agencies.findMany", params: Q.AgencyFindManyParams]
  | readonly [operation: "agencies.findManyJsonp", params: Q.AgencyFindManyParams & Q.JsonpCallbackParams]
  | readonly [operation: "agencies.list", params?: Q.AgencyListParams]
  | readonly [operation: "agencies.listJsonp", params: (Q.AgencyListParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "agencies.suggestions", params: Q.AgencySuggestionsParams]
  | readonly [operation: "agencies.suggestionsJsonp", params: Q.AgencySuggestionsParams & Q.JsonpCallbackParams]
  | readonly [operation: "categoryCounts.documentTypeCsv"]
  | readonly [operation: "categoryCounts.pageCountCsv"]
  | readonly [operation: "clippings.current"]
  | readonly [operation: "documentation.fetchOpenApi"]
  | readonly [operation: "documentation.fetchOpenApiJsonp", params: Q.JsonpCallbackParams]
  | readonly [operation: "documents.autocomplete", params: Q.DocumentAutocompleteParams]
  | readonly [operation: "documents.autocompleteJsonp", params: Q.DocumentAutocompleteParams & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.agency", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.agencyJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.daily", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.dailyJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.monthly", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.monthlyJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.quarterly", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.quarterlyJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.section", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.sectionJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.subtype", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.subtypeJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.topic", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.topicJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.type", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.typeJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.weekly", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.weeklyJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.facets.yearly", params?: Q.DocumentFacetParams]
  | readonly [operation: "documents.facets.yearlyJsonp", params: (Q.DocumentFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.find", params: Q.DocumentFindParams]
  | readonly [operation: "documents.findByCitation", params: Q.DocumentCitationFindParams]
  | readonly [operation: "documents.findByCitationJsonp", params: Q.DocumentCitationFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "documents.findCsv", params: Q.DocumentFindCsvParams]
  | readonly [operation: "documents.findJsonp", params: Q.DocumentFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "documents.findMany", params: Q.DocumentFindManyParams]
  | readonly [operation: "documents.findManyByCitation", params: Q.DocumentCitationFindManyParams]
  | readonly [operation: "documents.findManyByCitationJsonp", params: Q.DocumentCitationFindManyParams & Q.JsonpCallbackParams]
  | readonly [operation: "documents.findManyJsonp", params: Q.DocumentFindManyParams & Q.JsonpCallbackParams]
  | readonly [operation: "documents.search", params?: Q.DocumentSearchParams]
  | readonly [operation: "documents.searchCsv", params?: Q.DocumentSearchCsvParams]
  | readonly [operation: "documents.searchDetails", params?: Q.DocumentSearchDetailsParams]
  | readonly [operation: "documents.searchDetailsJsonp", params: (Q.DocumentSearchDetailsParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.searchJsonp", params: (Q.DocumentSearchParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "documents.searchRss", params?: Q.DocumentSearchRssParams]
  | readonly [operation: "effectiveDates.calculate", params: Q.EffectiveDatesParams]
  | readonly [operation: "effectiveDates.calculateJsonp", params: Q.EffectiveDatesParams & Q.JsonpCallbackParams]
  | readonly [operation: "holidays.list"]
  | readonly [operation: "holidays.listJsonp", params: Q.JsonpCallbackParams]
  | readonly [operation: "images.find", params: Q.ImageFindParams]
  | readonly [operation: "images.findJsonp", params: Q.ImageFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "issues.current"]
  | readonly [operation: "issues.currentJsonp", params: Q.JsonpCallbackParams]
  | readonly [operation: "issues.find", params: Q.IssueFindParams]
  | readonly [operation: "issues.findJsonp", params: Q.IssueFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.availableOn", params: Q.PublicInspectionAvailableOnParams]
  | readonly [operation: "publicInspection.availableOnJsonp", params: Q.PublicInspectionAvailableOnParams & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.current", params?: Q.PublicInspectionCurrentParams]
  | readonly [operation: "publicInspection.currentCsv", params?: Q.PublicInspectionCurrentCsvParams]
  | readonly [operation: "publicInspection.currentJsonp", params: (Q.PublicInspectionCurrentParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.facets.agencies", params?: Q.PublicInspectionFacetParams]
  | readonly [operation: "publicInspection.facets.agenciesJsonp", params: (Q.PublicInspectionFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.facets.agency", params?: Q.PublicInspectionFacetParams]
  | readonly [operation: "publicInspection.facets.agencyJsonp", params: (Q.PublicInspectionFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.facets.type", params?: Q.PublicInspectionFacetParams]
  | readonly [operation: "publicInspection.facets.typeJsonp", params: (Q.PublicInspectionFacetParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.find", params: Q.PublicInspectionFindParams]
  | readonly [operation: "publicInspection.findJsonp", params: Q.PublicInspectionFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.findMany", params: Q.PublicInspectionFindManyParams]
  | readonly [operation: "publicInspection.findManyJsonp", params: Q.PublicInspectionFindManyParams & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.issues.facets.daily", params: Q.PublicInspectionIssueDailyFacetParams]
  | readonly [operation: "publicInspection.issues.facets.dailyJsonp", params: Q.PublicInspectionIssueDailyFacetParams & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.issues.facets.type", params: Q.PublicInspectionIssueTypeFacetParams]
  | readonly [operation: "publicInspection.issues.facets.typeJsonp", params: Q.PublicInspectionIssueTypeFacetParams & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.search", params?: Q.PublicInspectionSearchParams]
  | readonly [operation: "publicInspection.searchCsv", params?: Q.PublicInspectionSearchCsvParams]
  | readonly [operation: "publicInspection.searchDetails", params?: Q.PublicInspectionSearchDetailsParams]
  | readonly [operation: "publicInspection.searchDetailsJsonp", params: (Q.PublicInspectionSearchDetailsParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.searchJsonp", params: (Q.PublicInspectionSearchParams | undefined) & Q.JsonpCallbackParams]
  | readonly [operation: "publicInspection.searchRss", params?: Q.PublicInspectionSearchRssParams]
  | readonly [operation: "sections.list"]
  | readonly [operation: "sections.listJsonp", params: Q.JsonpCallbackParams]
  | readonly [operation: "siteNotifications.find", params: Q.SiteNotificationFindParams]
  | readonly [operation: "siteNotifications.findJsonp", params: Q.SiteNotificationFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "suggestedSearches.find", params: Q.SuggestedSearchFindParams]
  | readonly [operation: "suggestedSearches.findJsonp", params: Q.SuggestedSearchFindParams & Q.JsonpCallbackParams]
  | readonly [operation: "suggestedSearches.list"]
  | readonly [operation: "suggestedSearches.listBySections", params: Q.SuggestedSearchSectionsParams]
  | readonly [operation: "suggestedSearches.listBySectionsJsonp", params: Q.SuggestedSearchSectionsParams & Q.JsonpCallbackParams]
  | readonly [operation: "suggestedSearches.listJsonp", params: Q.JsonpCallbackParams]
  | readonly [operation: "topics.list"]
  | readonly [operation: "topics.suggestions", params: Q.TopicSuggestionsParams]
  | readonly [operation: "topics.suggestionsJsonp", params: Q.TopicSuggestionsParams & Q.JsonpCallbackParams];
export type RawOperationId = RawCall[0];
type JsonOperation = "agencies.find" | "agencies.findMany" | "agencies.list" | "agencies.suggestions" | "clippings.current" | "documentation.fetchOpenApi" | "documents.autocomplete" | "documents.facets.agency" | "documents.facets.daily" | "documents.facets.monthly" | "documents.facets.quarterly" | "documents.facets.section" | "documents.facets.subtype" | "documents.facets.topic" | "documents.facets.type" | "documents.facets.weekly" | "documents.facets.yearly" | "documents.find" | "documents.findByCitation" | "documents.findMany" | "documents.findManyByCitation" | "documents.search" | "documents.searchDetails" | "effectiveDates.calculate" | "holidays.list" | "images.find" | "issues.current" | "issues.find" | "publicInspection.availableOn" | "publicInspection.current" | "publicInspection.facets.agencies" | "publicInspection.facets.agency" | "publicInspection.facets.type" | "publicInspection.find" | "publicInspection.findMany" | "publicInspection.issues.facets.daily" | "publicInspection.issues.facets.type" | "publicInspection.search" | "publicInspection.searchDetails" | "sections.list" | "siteNotifications.find" | "suggestedSearches.find" | "suggestedSearches.list" | "suggestedSearches.listBySections" | "topics.list" | "topics.suggestions";
export type RawResult<O extends RawOperationId> = O extends JsonOperation ? unknown : string;
export interface RawResponses {request<const C extends RawCall>(...call:C):Promise<RawResult<C[0]>>;}
const arity:Readonly<Record<string,"none"|"optional"|"required">> = Object.freeze({
  "agencies.find": "required",
  "agencies.findJsonp": "required",
  "agencies.findMany": "required",
  "agencies.findManyJsonp": "required",
  "agencies.list": "optional",
  "agencies.listJsonp": "required",
  "agencies.suggestions": "required",
  "agencies.suggestionsJsonp": "required",
  "categoryCounts.documentTypeCsv": "none",
  "categoryCounts.pageCountCsv": "none",
  "clippings.current": "none",
  "documentation.fetchOpenApi": "none",
  "documentation.fetchOpenApiJsonp": "required",
  "documents.autocomplete": "required",
  "documents.autocompleteJsonp": "required",
  "documents.facets.agency": "optional",
  "documents.facets.agencyJsonp": "required",
  "documents.facets.daily": "optional",
  "documents.facets.dailyJsonp": "required",
  "documents.facets.monthly": "optional",
  "documents.facets.monthlyJsonp": "required",
  "documents.facets.quarterly": "optional",
  "documents.facets.quarterlyJsonp": "required",
  "documents.facets.section": "optional",
  "documents.facets.sectionJsonp": "required",
  "documents.facets.subtype": "optional",
  "documents.facets.subtypeJsonp": "required",
  "documents.facets.topic": "optional",
  "documents.facets.topicJsonp": "required",
  "documents.facets.type": "optional",
  "documents.facets.typeJsonp": "required",
  "documents.facets.weekly": "optional",
  "documents.facets.weeklyJsonp": "required",
  "documents.facets.yearly": "optional",
  "documents.facets.yearlyJsonp": "required",
  "documents.find": "required",
  "documents.findByCitation": "required",
  "documents.findByCitationJsonp": "required",
  "documents.findCsv": "required",
  "documents.findJsonp": "required",
  "documents.findMany": "required",
  "documents.findManyByCitation": "required",
  "documents.findManyByCitationJsonp": "required",
  "documents.findManyJsonp": "required",
  "documents.search": "optional",
  "documents.searchCsv": "optional",
  "documents.searchDetails": "optional",
  "documents.searchDetailsJsonp": "required",
  "documents.searchJsonp": "required",
  "documents.searchRss": "optional",
  "effectiveDates.calculate": "required",
  "effectiveDates.calculateJsonp": "required",
  "holidays.list": "none",
  "holidays.listJsonp": "required",
  "images.find": "required",
  "images.findJsonp": "required",
  "issues.current": "none",
  "issues.currentJsonp": "required",
  "issues.find": "required",
  "issues.findJsonp": "required",
  "publicInspection.availableOn": "required",
  "publicInspection.availableOnJsonp": "required",
  "publicInspection.current": "optional",
  "publicInspection.currentCsv": "optional",
  "publicInspection.currentJsonp": "required",
  "publicInspection.facets.agencies": "optional",
  "publicInspection.facets.agenciesJsonp": "required",
  "publicInspection.facets.agency": "optional",
  "publicInspection.facets.agencyJsonp": "required",
  "publicInspection.facets.type": "optional",
  "publicInspection.facets.typeJsonp": "required",
  "publicInspection.find": "required",
  "publicInspection.findJsonp": "required",
  "publicInspection.findMany": "required",
  "publicInspection.findManyJsonp": "required",
  "publicInspection.issues.facets.daily": "required",
  "publicInspection.issues.facets.dailyJsonp": "required",
  "publicInspection.issues.facets.type": "required",
  "publicInspection.issues.facets.typeJsonp": "required",
  "publicInspection.search": "optional",
  "publicInspection.searchCsv": "optional",
  "publicInspection.searchDetails": "optional",
  "publicInspection.searchDetailsJsonp": "required",
  "publicInspection.searchJsonp": "required",
  "publicInspection.searchRss": "optional",
  "sections.list": "none",
  "sections.listJsonp": "required",
  "siteNotifications.find": "required",
  "siteNotifications.findJsonp": "required",
  "suggestedSearches.find": "required",
  "suggestedSearches.findJsonp": "required",
  "suggestedSearches.list": "none",
  "suggestedSearches.listBySections": "required",
  "suggestedSearches.listBySectionsJsonp": "required",
  "suggestedSearches.listJsonp": "required",
  "topics.list": "none",
  "topics.suggestions": "required",
  "topics.suggestionsJsonp": "required"
});
export function rawResponses(client:FederalRegisterClient):RawResponses{
 const view=new FederalRegisterClient();bindRawRuntime(client,view);
 return Object.freeze({async request<const C extends RawCall>(...call:C):Promise<RawResult<C[0]>>{
  const [op,...args]=call;
  if(typeof op!=="string"||!Object.prototype.hasOwnProperty.call(arity,op))throw new RequestValidationError("Unknown raw operation","operation");
  const mode=arity[op];if(args.length>1||(mode==="none"&&args.length!==0)||(mode==="required"&&(args.length!==1||args[0]===undefined)))throw new RequestValidationError("Wrong raw operation argument count","params");
  const segments=op.split(".");const method=segments.pop()!;
  let target:unknown=view;
  for(const key of segments)target=(target as Record<string,unknown>)[key];
  const fn=(target as Record<string,unknown>)[method];
  if(typeof fn!=="function")throw Error("Registered raw operation unavailable");
  return await Reflect.apply(fn,target,args) as RawResult<C[0]>;
 }});
}
