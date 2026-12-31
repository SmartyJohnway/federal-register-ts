import type {ProjectionParameters, ProjectionResult, FieldUniverse, Exact} from "./projection-contract";
import { encodePathIdentifier, encodePathList } from "../request/path";
/**
 * R0-07B / R2-04 Agencies Service
 *
 * Implements the 4 frozen core JSON Agency operations:
 * 1. fr.agencies.list(params?: AgencyListParams): Promise<AgencyIndexItem<K>[]>
 * 2. fr.agencies.find(params: AgencyFindParams): Promise<AgencyProjection<K>>
 * 3. fr.agencies.findMany(params: AgencyFindManyParams): Promise<AgencyProjection<K>[]>
 * 4. fr.agencies.suggestions(params: AgencySuggestionsParams): Promise<AgencyProjection<K>[]>
 */

import type { FederalRegisterClient } from "../core/client";
import { getInternalClientRuntime } from "../core/internal/runtime";
import {
  decodeJsonResponse,
  classifyAgencyHttpError,
  classifyGenericHttpError,
  type DecodedResponse,
} from "../core/transport";
import { QuerySerializer } from "../request/serializer";
import type {
  AgencyListParams,
  AgencyFindParams,
  AgencyFindManyParams,
  AgencySuggestionsParams,
  AgencyField,
  JsonpCallbackParams,
} from "../request/types";
import type {
  AgencyIndexItem,
  AgencyProjection,
  JsonpText,
} from "./models";

/**
 * Operation-aware agency find decoder using classifyAgencyHttpError.
 * HTTP 404 with { error: 404 } produces FederalRegisterAgencyNotFoundError.
 */
function agencyFindDecoder<T>(decoded: DecodedResponse): T {
  if (decoded.status >= 200 && decoded.status < 300) {
    return decodeJsonResponse(decoded);
  }
  throw classifyAgencyHttpError(decoded);
}

/**
 * Agency multi-lookup decoder normalizing upstream single-item response to plain array.
 */
function decodeAgencyListResponse<T>(decoded: DecodedResponse): T[] {
  const parsed = decodeJsonResponse(decoded);
  if (Array.isArray(parsed)) {
    return parsed as T[];
  }
  if (parsed && typeof parsed === "object") {
    return [parsed as T];
  }
  return [];
}

export class AgenciesService {
  readonly #client: FederalRegisterClient;

  constructor(client: FederalRegisterClient) {
    this.#client = client;
  }

  /**
   * 1. List all agencies.
   * Path: /agencies
   * Note: Always augmented with json_url on each agency index item.
   */
  list<const F extends readonly [FieldUniverse["agencies.list"],...FieldUniverse["agencies.list"][]]>(params: Omit<ProjectionParameters["agencies.list"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"agencies.list",{readonly fields:F}>>;
  list<const A extends ProjectionParameters["agencies.list"]>(params: Exact<A,ProjectionParameters["agencies.list"]>): Promise<ProjectionResult<"agencies.list",A>>;
  list(params?: undefined): Promise<ProjectionResult<"agencies.list",undefined>>;
  list(params: ProjectionParameters["agencies.list"] | undefined): Promise<ProjectionResult<"agencies.list",ProjectionParameters["agencies.list"] | undefined>>;
  async list(params?: ProjectionParameters["agencies.list"]): Promise<unknown> {
    const entries = params ? QuerySerializer.serializeAgencyListParams(params) : [];
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      "/agencies",
      qs,
      decodeJsonResponse, "agencies.list"
    );
  }

  /**
   * 2. Single agency lookup by numeric ID or slug.
   * Path: /agencies/{idOrSlug}
   * Throws FederalRegisterAgencyNotFoundError on 404 { error: 404 }.
   */
  find<const F extends readonly [FieldUniverse["agencies.find"],...FieldUniverse["agencies.find"][]]>(params: Omit<ProjectionParameters["agencies.find"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"agencies.find",{readonly fields:F}>>;
  find<const A extends ProjectionParameters["agencies.find"]>(params: Exact<A,ProjectionParameters["agencies.find"]>): Promise<ProjectionResult<"agencies.find",A>>;
  async find(params: ProjectionParameters["agencies.find"]): Promise<unknown> {
    const { pathSegment, entries } = QuerySerializer.serializeAgencyFind(params);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedPath = encodePathIdentifier(pathSegment, "idOrSlug");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      `/agencies/${encodedPath}`,
      qs,
      agencyFindDecoder, "agencies.find"
    );
  }

  /**
   * 3. Multiple agency lookup by comma-separated numeric IDs.
   * Path: /agencies/{ids}
   * Upstream returns plain AgencyProjection<K>[] omitting missing IDs.
   * Does NOT return a MultiLookupEnvelope.
   */
  findMany<const F extends readonly [FieldUniverse["agencies.findMany"],...FieldUniverse["agencies.findMany"][]]>(params: Omit<ProjectionParameters["agencies.findMany"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"agencies.findMany",{readonly fields:F}>>;
  findMany<const A extends ProjectionParameters["agencies.findMany"]>(params: Exact<A,ProjectionParameters["agencies.findMany"]>): Promise<ProjectionResult<"agencies.findMany",A>>;
  async findMany(params: ProjectionParameters["agencies.findMany"]): Promise<unknown> {
    const { entries } = QuerySerializer.serializeAgencyFindMany(params);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedPath = encodePathList(params.ids.map(String), "id");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      `/agencies/${encodedPath}`,
      qs,
      decodeAgencyListResponse, "agencies.findMany"
    );
  }

  /**
   * 4. Agency suggestions by term.
   * Path: /agencies/suggestions
   * Returns AgencyProjection<K>[].
   */
  suggestions<const F extends readonly [FieldUniverse["agencies.suggestions"],...FieldUniverse["agencies.suggestions"][]]>(params: Omit<ProjectionParameters["agencies.suggestions"], "fields"> & {readonly fields:F}): Promise<ProjectionResult<"agencies.suggestions",{readonly fields:F}>>;
  suggestions<const A extends ProjectionParameters["agencies.suggestions"]>(params: Exact<A,ProjectionParameters["agencies.suggestions"]>): Promise<ProjectionResult<"agencies.suggestions",A>>;
  async suggestions(params: ProjectionParameters["agencies.suggestions"]): Promise<unknown> {
    const entries = QuerySerializer.serializeAgencySuggestionsParams(params);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<unknown>(
      "/agencies/suggestions",
      qs,
      decodeJsonResponse, "agencies.suggestions"
    );
  }

  // --- FR-PROTO-003 JSONP Sibling Methods ---

  /**
   * List all agencies JSONP format companion (FR-PROTO-003 companion to FR-AGENCY-001).
   */
  async listJsonp(params: (AgencyListParams | undefined) & JsonpCallbackParams): Promise<JsonpText> {
    const entries = params ? QuerySerializer.serializeAgencyListParams(params) : [];
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>("/agencies", qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) return decoded.rawText ?? "";
      throw classifyGenericHttpError(decoded);
    }, "agencies.listJsonp");
  }

  /**
   * Single agency lookup JSONP format companion (FR-PROTO-003 companion to FR-AGENCY-002).
   */
  async findJsonp(params: AgencyFindParams & JsonpCallbackParams): Promise<JsonpText> {
    const { pathSegment, entries } = QuerySerializer.serializeAgencyFind(params);
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedId = encodePathIdentifier(pathSegment, "idOrSlug");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>(`/agencies/${encodedId}`, qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) return decoded.rawText ?? "";
      throw classifyAgencyHttpError(decoded);
    }, "agencies.findJsonp");
  }

  /**
   * Multiple agency lookup JSONP format companion (FR-PROTO-003 companion to FR-AGENCY-004).
   */
  async findManyJsonp(params: AgencyFindManyParams & JsonpCallbackParams): Promise<JsonpText> {
    const { entries } = QuerySerializer.serializeAgencyFindMany(params);
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const encodedPath = encodePathList(params.ids.map(String), "id");
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>(`/agencies/${encodedPath}`, qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) return decoded.rawText ?? "";
      throw classifyGenericHttpError(decoded);
    }, "agencies.findManyJsonp");
  }

  /**
   * Agency suggestions JSONP format companion (FR-PROTO-003 companion to FR-AGENCY-005).
   */
  async suggestionsJsonp(params: AgencySuggestionsParams & JsonpCallbackParams): Promise<JsonpText> {
    const entries = QuerySerializer.serializeAgencySuggestionsParams(params);
    QuerySerializer.serializeJsonpCallback(params?.callback, entries, getInternalClientRuntime(this.#client).jsonpCallbackValidation);
    const qs = QuerySerializer.toQueryString(entries);
    const runtime = getInternalClientRuntime(this.#client);
    return runtime.execute<JsonpText>("/agencies/suggestions", qs, (decoded) => {
      if (decoded.status >= 200 && decoded.status < 300) return decoded.rawText ?? "";
      throw classifyGenericHttpError(decoded);
    }, "agencies.suggestionsJsonp");
  }
}
