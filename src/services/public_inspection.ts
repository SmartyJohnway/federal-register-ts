import type {ProjectionParameters, ProjectionResult, FieldUniverse, Exact} from "./projection-contract";
import { encodePathIdentifier, encodePathList } from "../request/path";
/**
 * R0-07B / R2-04 Public Inspection Service
 *
 * Implements the 6 frozen core JSON Public Inspection operations:
 * 1. fr.publicInspection.search(params?: PublicInspectionSearchParams): Promise<SearchResultEnvelope<PublicInspectionSearchItem<K>>>
 * 2. fr.publicInspection.availableOn(params: PublicInspectionAvailableOnParams): Promise<PublicInspectionIssueDocumentsEnvelope<PublicInspectionIssueItem<K>>>
 * 3. fr.publicInspection.current(params?: PublicInspectionCurrentParams): Promise<PublicInspectionIssueDocumentsEnvelope<PublicInspectionIssueItem<K>>>
 * 4. fr.publicInspection.find(params: PublicInspectionFindParams): Promise<PublicInspectionShow<K>>
 * 5. fr.publicInspection.findMany(params: PublicInspectionFindManyParams): Promise<MultiLookupEnvelope<PublicInspectionShow<K>>>
 * 6. fr.publicInspection.searchDetails(params?: PublicInspectionSearchDetailsParams): Promise<PublicInspectionSearchDetails>
 */

import type { FederalRegisterClient } from "../core/client";
import { getInternalClientRuntime } from "../core/internal/runtime";
import {
  decodeJsonResponse,
  classifySearchHttpError,
  classifyGenericHttpError,
  type DecodedResponse,
} from "../core/transport";
import { QuerySerializer } from "../request/serializer";
import type {
  PublicInspectionSearchParams,
  PublicInspectionAvailableOnParams,
  PublicInspectionCurrentParams,
  PublicInspectionFindParams,
  PublicInspectionFindManyParams,
  PublicInspectionSearchDetailsParams,
  PublicInspectionCurrentCsvParams,
  PublicInspectionSearchCsvParams,
  PublicInspectionSearchRssParams,
  PublicInspectionField,
  JsonpCallbackParams,
} from "../request/types";
import type {
  SearchResultEnvelope,
  PublicInspectionSearchItem,
  PublicInspectionIssueDocumentsEnvelope,
  PublicInspectionIssueItem,
  PublicInspectionShow,
  MultiLookupEnvelope,
  PublicInspectionSearchDetails,
  PublicInspectionShowDefaultField,
  PublicInspectionCsvText,
  PublicInspectionRssXmlText,
  JsonpText,
} from "./models";
import {
  PublicInspectionFacetsService,
  PublicInspectionIssuesService,
} from "./facets";

/**
 * Operation-aware search decoder using classifySearchHttpError.
 */
function searchDecoder<T>(decoded: DecodedResponse): T {
  if (decoded.status >= 200 && decoded.status < 300) {
    return decodeJsonResponse(decoded);
  }
  throw classifySearchHttpError(decoded);
}

/**
 * Multi-lookup decoder normalizing upstream single-item response polymorphism.
 */
function decodePublicInspectionMultiLookupResponse<T>(decoded: DecodedResponse): MultiLookupEnvelope<T> {
  const parsed = decodeJsonResponse(decoded);
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    if ("results" in parsed && Array.isArray(parsed.results)) {
      return parsed as MultiLookupEnvelope<T>;
    }
    if ("errors" in parsed && parsed.errors && typeof parsed.errors === "object") {
      return {
        count: typeof (parsed as any).count === "number" ? (parsed as any).count : 0,
        results: Array.isArray((parsed as any).results) ? (parsed as any).results : [],
        errors: (parsed as any).errors,
      } as MultiLookupEnvelope<T>;
    }
    return {
      count: 1,
      results: [parsed as T],
    };
  }
  return parsed as MultiLookupEnvelope<T>;
}

export class PublicInspectionService {
  readonly #client: FederalRegisterClient;

  /**
   * Public Inspection Document Facets sub-namespace (fr.publicInspection.facets.*)
   */
  readonly facets: PublicInspectionFacetsService;

  /**
   * Public Inspection Issues presenter (fr.publicInspection.issues.*)
   */
  readonly issues: PublicInspectionIssuesService;

  constructor(client: FederalRegisterClient) {
    this.#client = client;
    this.facets = new PublicInspectionFacetsService(client);
    this.issues = new PublicInspectionIssuesService(client);
  }


  /**
   * 1. Public Inspection search with structured conditions and full-text search.
   * Path: /public-inspection-documents
   */
  search<const F extends readonly [FieldUniverse["publicInspection.search"],...FieldUniverse["publicInspection.search"][]]>(params: Omit<ProjectionParameters["publicInspection.search"], "fields" | "metadataOnly"> & { readonly fields:F; readonly metadataOnly:true }): Promise<ProjectionResult<"publicInspection.search",{readonly fields:F; readonly metadataOnly:true}>>;
  search<const F extends readonly [FieldUniverse["publicInspection.search"],...FieldUniverse["publicInspection.search"][]]>(params: Omit<ProjectionParameters["publicInspection.search"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"publicInspection.search",{readonly fields:F}>>;
  search<const A extends ProjectionParameters["publicInspection.search"]>(params: Exact<A,ProjectionParameters["publicInspection.search"]>): Promise<ProjectionResult<"publicInspection.search",A>>;
  search(params?: undefined): Promise<ProjectionResult<"publicInspection.search",undefined>>;
  search(params: ProjectionParameters["publicInspection.search"] | undefined): Promise<ProjectionResult<"publicInspection.search",ProjectionParameters["publicInspection.search"] | undefined>>;
  async search(params?: ProjectionParameters["publicInspection.search"]): Promise<unknown> {
    const entries = params ? QuerySerializer.serializePublicInspectionSearchParams(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      "/public-inspection-documents",
      qs,
      searchDecoder, "publicInspection.search"
    );
  }

  /**
   * 2. Available-on exact issue-date retrieval.
   * Path: /public-inspection-documents?conditions[available_on]=YYYY-MM-DD
   * Returns PublicInspectionIssueDocumentsEnvelope.
   */
  availableOn<const F extends readonly [FieldUniverse["publicInspection.availableOn"],...FieldUniverse["publicInspection.availableOn"][]]>(params: Omit<ProjectionParameters["publicInspection.availableOn"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"publicInspection.availableOn",{readonly fields:F}>>;
  availableOn<const A extends ProjectionParameters["publicInspection.availableOn"]>(params: Exact<A,ProjectionParameters["publicInspection.availableOn"]>): Promise<ProjectionResult<"publicInspection.availableOn",A>>;
  async availableOn(params: ProjectionParameters["publicInspection.availableOn"]): Promise<unknown> {
    const entries = QuerySerializer.serializePublicInspectionAvailableOnParams(params);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      "/public-inspection-documents",
      qs,
      decodeJsonResponse, "publicInspection.availableOn"
    );
  }

  /**
   * 3. Current Public Inspection documents.
   * Path: /public-inspection-documents/current
   * Returns PublicInspectionIssueDocumentsEnvelope.
   */
  current<const F extends readonly [FieldUniverse["publicInspection.current"],...FieldUniverse["publicInspection.current"][]]>(params: Omit<ProjectionParameters["publicInspection.current"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"publicInspection.current",{readonly fields:F}>>;
  current<const A extends ProjectionParameters["publicInspection.current"]>(params: Exact<A,ProjectionParameters["publicInspection.current"]>): Promise<ProjectionResult<"publicInspection.current",A>>;
  current(params?: undefined): Promise<ProjectionResult<"publicInspection.current",undefined>>;
  current(params: ProjectionParameters["publicInspection.current"] | undefined): Promise<ProjectionResult<"publicInspection.current",ProjectionParameters["publicInspection.current"] | undefined>>;
  async current(params?: ProjectionParameters["publicInspection.current"]): Promise<unknown> {
    const entries = params ? QuerySerializer.serializePublicInspectionCurrentParams(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      "/public-inspection-documents/current",
      qs,
      decodeJsonResponse, "publicInspection.current"
    );
  }

  /**
   * 4. Single Public Inspection document lookup by document number.
   * Path: /public-inspection-documents/{documentNumber}
   */
  find<const F extends readonly [FieldUniverse["publicInspection.find"],...FieldUniverse["publicInspection.find"][]]>(params: Omit<ProjectionParameters["publicInspection.find"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"publicInspection.find",{readonly fields:F}>>;
  find<const A extends ProjectionParameters["publicInspection.find"]>(params: Exact<A,ProjectionParameters["publicInspection.find"]>): Promise<ProjectionResult<"publicInspection.find",A>>;
  async find(params: ProjectionParameters["publicInspection.find"]): Promise<unknown> {
    const entries = QuerySerializer.serializePublicInspectionFindQuery(params);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedDocNumber = encodePathIdentifier(params.documentNumber, "documentNumber");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      `/public-inspection-documents/${encodedDocNumber}`,
      qs,
      decodeJsonResponse, "publicInspection.find"
    );
  }

  /**
   * 5. Multiple Public Inspection document lookup by comma-separated numbers.
   * Path: /public-inspection-documents/{documentNumbers}
   * Returns MultiLookupEnvelope. Partial success with not_found errors is resolved, NOT thrown.
   */
  findMany<const F extends readonly [FieldUniverse["publicInspection.findMany"],...FieldUniverse["publicInspection.findMany"][]]>(params: Omit<ProjectionParameters["publicInspection.findMany"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"publicInspection.findMany",{readonly fields:F}>>;
  findMany<const A extends ProjectionParameters["publicInspection.findMany"]>(params: Exact<A,ProjectionParameters["publicInspection.findMany"]>): Promise<ProjectionResult<"publicInspection.findMany",A>>;
  async findMany(params: ProjectionParameters["publicInspection.findMany"]): Promise<unknown> {
    const { entries } = QuerySerializer.serializePublicInspectionFindMany(params);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedPathSegment = encodePathList(params.documentNumbers, "documentNumber");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      `/public-inspection-documents/${encodedPathSegment}`,
      qs,
      decodePublicInspectionMultiLookupResponse, "publicInspection.findMany"
    );
  }

  /**
   * 6. Public Inspection search details.
   * Path: /public-inspection-documents/search-details
   */
  async searchDetails(
    params?: PublicInspectionSearchDetailsParams
  ): Promise<PublicInspectionSearchDetails> {
    const entries = params ? QuerySerializer.serializePublicInspectionSearchDetailsParams(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<PublicInspectionSearchDetails>(
      "/public-inspection-documents/search-details",
      qs,
      searchDecoder, "publicInspection.searchDetails"
    );
  }

  /**
   * 7. Public Inspection current CSV export (FR-PI-004).
   * Path: /public-inspection-documents/current.csv
   */
  async currentCsv(
    params?: PublicInspectionCurrentCsvParams
  ): Promise<PublicInspectionCsvText> {
    const entries = params ? QuerySerializer.serializePublicInspectionCurrentParams(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<PublicInspectionCsvText>(
      "/public-inspection-documents/current.csv",
      qs,
      (decoded) => {
        if (decoded.status >= 200 && decoded.status < 300) {
          return decoded.rawText ?? "";
        }
        throw classifyGenericHttpError(decoded);
      }, "publicInspection.currentCsv"
    );
  }

  /**
   * 8. Public Inspection search CSV export (FR-PI-007).
   * Path: /public-inspection-documents.csv
   */
  async searchCsv(
    params?: PublicInspectionSearchCsvParams
  ): Promise<PublicInspectionCsvText> {
    const entries = params ? QuerySerializer.serializePublicInspectionSearchCsvParams(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<PublicInspectionCsvText>(
      "/public-inspection-documents.csv",
      qs,
      (decoded) => {
        if (decoded.status >= 200 && decoded.status < 300) {
          return decoded.rawText ?? "";
        }
        throw classifySearchHttpError(decoded);
      }, "publicInspection.searchCsv"
    );
  }

  /**
   * 9. Public Inspection search RSS feed (FR-PI-008).
   * Path: /public-inspection-documents.rss
   */
  async searchRss(
    params?: PublicInspectionSearchRssParams
  ): Promise<PublicInspectionRssXmlText> {
    const entries = params ? QuerySerializer.serializePublicInspectionSearchConditionsOnly(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<PublicInspectionRssXmlText>(
      "/public-inspection-documents.rss",
      qs,
      (decoded) => {
        if (decoded.status >= 200 && decoded.status < 300) {
          return decoded.rawText ?? "";
        }
        throw classifySearchHttpError(decoded);
      }, "publicInspection.searchRss"
    );
  }

  // --- FR-PROTO-003 JSONP Sibling Methods ---

  /**
   * Public inspection search JSONP format companion (FR-PROTO-003 companion to FR-PI-001).
   */
  async searchJsonp(params: (PublicInspectionSearchParams | undefined) & JsonpCallbackParams): Promise<JsonpText> {
    const entries = params ? QuerySerializer.serializePublicInspectionSearchParams(params) : [];
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>("/public-inspection-documents", qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) {
        return decoded.rawText ?? "";
      }
      throw classifySearchHttpError(decoded);
    }, "publicInspection.searchJsonp");
  }

  /**
   * Available on date JSONP format companion (FR-PROTO-003 companion to FR-PI-002).
   */
  async availableOnJsonp(params: PublicInspectionAvailableOnParams & JsonpCallbackParams): Promise<JsonpText> {
    const entries = QuerySerializer.serializePublicInspectionAvailableOnParams(params);
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>("/public-inspection-documents", qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) {
        return decoded.rawText ?? "";
      }
      throw classifyGenericHttpError(decoded);
    }, "publicInspection.availableOnJsonp");
  }

  /**
   * Current public inspection JSONP format companion (FR-PROTO-003 companion to FR-PI-003).
   */
  async currentJsonp(params: (PublicInspectionCurrentParams | undefined) & JsonpCallbackParams): Promise<JsonpText> {
    const entries = params ? QuerySerializer.serializePublicInspectionCurrentParams(params) : [];
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>("/public-inspection-documents/current", qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) {
        return decoded.rawText ?? "";
      }
      throw classifyGenericHttpError(decoded);
    }, "publicInspection.currentJsonp");
  }

  /**
   * Single public inspection document lookup JSONP format companion (FR-PROTO-003 companion to FR-PI-005).
   */
  async findJsonp(params: PublicInspectionFindParams & JsonpCallbackParams): Promise<JsonpText> {
    const entries = QuerySerializer.serializePublicInspectionFindQuery(params);
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedDocNumber = encodePathIdentifier(params.documentNumber, "documentNumber");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>(`/public-inspection-documents/${encodedDocNumber}`, qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) {
        return decoded.rawText ?? "";
      }
      throw classifyGenericHttpError(decoded);
    }, "publicInspection.findJsonp");
  }

  /**
   * Multiple public inspection document lookup JSONP format companion (FR-PROTO-003 companion to FR-PI-006).
   */
  async findManyJsonp(params: PublicInspectionFindManyParams & JsonpCallbackParams): Promise<JsonpText> {
    const { entries } = QuerySerializer.serializePublicInspectionFindMany(params);
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedPathSegment = encodePathList(params.documentNumbers, "documentNumber");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>(`/public-inspection-documents/${encodedPathSegment}`, qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) {
        return decoded.rawText ?? "";
      }
      throw classifyGenericHttpError(decoded);
    }, "publicInspection.findManyJsonp");
  }

  /**
   * Public inspection search details JSONP format companion (FR-PROTO-003 companion to FR-PI-009).
   */
  async searchDetailsJsonp(params: (PublicInspectionSearchDetailsParams | undefined) & JsonpCallbackParams): Promise<JsonpText> {
    const entries = params ? QuerySerializer.serializePublicInspectionSearchDetailsParams(params) : [];
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>("/public-inspection-documents/search-details", qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) {
        return decoded.rawText ?? "";
      }
      throw classifySearchHttpError(decoded);
    }, "publicInspection.searchDetailsJsonp");
  }
}

