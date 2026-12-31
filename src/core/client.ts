/**
 * R0-07A / R2-03 / R2-04 Canonical FederalRegisterClient
 *
 * Implements the frozen Client contract defined in:
 * - R0-07A_Canonical_SDK_Architecture_and_Naming_Policy_2026-09-12.md
 * - R0-07B_Operation_Namespace_and_Export_Surface_2026-09-12.md
 * - R2-03 Public Client Configuration Contract Clarification v1.0
 * - R2-03_Internal_Transport_Architecture_Contract_Adjudication_Clarification_v1.0
 * - R2-04 Core Resource Families Authorization & Execution Contract
 */

import { initializeClientRuntime } from "./internal/runtime";
import {validateTransportPolicy,type FederalRegisterTransportPolicy} from "./policy";
import { DocumentsService } from "../services/documents";
import { PublicInspectionService } from "../services/public_inspection";
import { AgenciesService } from "../services/agencies";
import { TopicsService } from "../services/topics";
import { SectionsService } from "../services/sections";
import { SuggestedSearchesService } from "../services/suggested_searches";
import { HolidaysService } from "../services/holidays";
import { EffectiveDatesService } from "../services/effective_dates";
import { IssuesService } from "../services/issues";
import { ImagesService } from "../services/images";
import { CategoryCountsService } from "../services/category_counts";
import { SiteNotificationsService } from "../services/site_notifications";
import { DocumentationService } from "../services/documentation";
import { ClippingsService } from "../services/clippings";

/**
 * Exact frozen public client configuration interface.
 * R2-03 clarification: exactly baseUrl and fetch spellings.
 */
export interface FederalRegisterClientOptions {
  readonly baseUrl?: string;
  readonly fetch?: typeof globalThis.fetch;
  /** Default typed wire-domain validation; structural adds format and route checks. */
  readonly responseValidation?: "typed" | "structural";
  /** Explicit transport behavior; omission preserves legacy calls. */
  readonly transport?: FederalRegisterTransportPolicy;
  /** Mandatory own-data option validation; false is no longer accepted. */
  readonly strictOptions?: true;
  /** Canonical credential-free URL is mandatory; explicit strict policy also controls redirects and effective URLs. */
  readonly baseUrlPolicy?: "strict";
  /** Mandatory conservative ASCII JavaScript member-path callback grammar. */
  readonly jsonpCallbackValidation?: "safe";
}

/**
 * Internal default base URL.
 * Retained internally; not exported publicly.
 */
const DEFAULT_BASE_URL = "https://www.federalregister.gov/api/v1";

import { RequestValidationError } from "../request/validation";

function validateBaseUrl(url: unknown, strict=false): string {
  if (url === undefined) return DEFAULT_BASE_URL;
  const bad=(message:string):never=>{throw new RequestValidationError(message,"baseUrl");};
  if(typeof url!=="string"||!url.trim())return bad("baseUrl must be a nonempty HTTP(S) absolute URL string.");
  const trimmed=url.trim();let parsed:URL;try{parsed=new URL(trimmed);}catch{return bad("baseUrl must be a valid absolute URL.");}
  if(parsed.protocol!=="http:"&&parsed.protocol!=="https:")return bad("baseUrl protocol must be HTTP or HTTPS.");
  if(trimmed.includes("?")||trimmed.includes("#"))return bad("baseUrl cannot contain query parameters or fragments.");
  if(strict){const canonical=parsed.origin+parsed.pathname;const authority=/^https?:\/\/([^/]+)/.exec(trimmed)?.[1];
    if(url!==trimmed||parsed.username||parsed.password||!authority||authority.includes("@")||/[\u0000-\u0020\u007f\\]/.test(trimmed)||/%(?![0-9a-fA-F]{2})/.test(trimmed)||(trimmed!==canonical&&!(parsed.pathname==="/"&&trimmed===parsed.origin)))return bad("Strict baseUrl requires a canonical credential-free HTTP(S) URL.");
  }
  return trimmed.replace(/\/+$/, "");
}

function validateFetchFn(fetchFn: any): typeof globalThis.fetch {
  if (fetchFn === undefined) {
    return globalThis.fetch;
  }
  if (typeof fetchFn !== "function") {
    throw new RequestValidationError(
      "fetch option must be a function.",
      "fetch",
      fetchFn
    );
  }
  return fetchFn;
}

export class FederalRegisterClient {
  #baseUrl: string;
  #fetch: typeof globalThis.fetch;

  /**
   * Core Document operations service namespace (R0-07B / R2-04 / R2-06).
   */
  readonly documents: DocumentsService;

  /**
   * Core Public Inspection operations service namespace (R0-07B / R2-04 / R2-06).
   */
  readonly publicInspection: PublicInspectionService;

  /**
   * Core Agency operations service namespace (R0-07B / R2-04).
   */
  readonly agencies: AgenciesService;

  /**
   * Topics operations service namespace (R0-07B / R2-06).
   */
  readonly topics: TopicsService;

  /**
   * Sections operations service namespace (R0-07B / R2-06).
   */
  readonly sections: SectionsService;

  /**
   * Suggested Searches operations service namespace (R0-07B / R2-06).
   */
  readonly suggestedSearches: SuggestedSearchesService;

  /**
   * Holidays operations service namespace (R0-07B / R2-06).
   */
  readonly holidays: HolidaysService;

  /**
   * Effective Dates operations service namespace (R0-07B / R2-06).
   */
  readonly effectiveDates: EffectiveDatesService;

  /**
   * Issues operations service namespace (R0-07B / R2-06).
   */
  readonly issues: IssuesService;

  /**
   * Images operations service namespace (R0-07B / R2-06).
   */
  readonly images: ImagesService;

  /**
   * Category Counts operations service namespace (R0-07B / R2-06).
   */
  readonly categoryCounts: CategoryCountsService;

  /**
   * Site Notifications operations service namespace (R0-07B / R2-06).
   */
  readonly siteNotifications: SiteNotificationsService;

  /**
   * Documentation operations service namespace (R0-07B / R2-06).
   */
  readonly documentation: DocumentationService;

  /**
   * Web Clippings operations service namespace (R0-07B / R2-06).
   */
  readonly clippings: ClippingsService;

  constructor(options?: FederalRegisterClientOptions) {
    if(options!==undefined){
      if(typeof options!=="object"||options===null||Array.isArray(options))throw new RequestValidationError("Client options must be an object","options");
      const proto=Object.getPrototypeOf(options),allowed=new Set(["baseUrl","fetch","responseValidation","transport","strictOptions","jsonpCallbackValidation","baseUrlPolicy"]);
      if((proto!==Object.prototype&&proto!==null)||Reflect.ownKeys(options).some(k=>{const d=Object.getOwnPropertyDescriptor(options,k);return typeof k!=="string"||!allowed.has(k)||!d?.enumerable||!("value" in d);}))throw new RequestValidationError("Client options must be known own enumerable data properties","options");
    }
    if(options?.strictOptions!==undefined&&options.strictOptions!==true)throw new RequestValidationError("strictOptions:false is no longer supported","strictOptions");
    if(options?.jsonpCallbackValidation!==undefined&&options.jsonpCallbackValidation!=="safe")throw new RequestValidationError("jsonpCallbackValidation must be safe","jsonpCallbackValidation");
    const transport=validateTransportPolicy(options?.transport);
    if(options?.responseValidation!==undefined&&options.responseValidation!=="typed"&&options.responseValidation!=="structural")throw new RequestValidationError("responseValidation must be typed or structural","responseValidation");
    if(options?.baseUrlPolicy!==undefined&&options.baseUrlPolicy!=="strict")throw new RequestValidationError("baseUrlPolicy must be strict","baseUrlPolicy");
    const baseUrl=validateBaseUrl(options?.baseUrl,true);
    const fetchFn=validateFetchFn(options?.fetch);
    this.#baseUrl = baseUrl;
    this.#fetch = fetchFn;

    // Register this instance's transport in the internal runtime bridge.
    // The runtime closure captures baseUrl and fetchFn by value —
    // no process-global mutable state is involved.
    initializeClientRuntime(this, { baseUrl, fetch: fetchFn, responseValidation: options?.responseValidation, transport, jsonpCallbackValidation: "safe", strictUrl: options?.baseUrlPolicy==="strict" });

    // Initialize core resource service namespaces bound to this client instance
    this.documents = new DocumentsService(this);
    this.publicInspection = new PublicInspectionService(this);
    this.agencies = new AgenciesService(this);
    this.topics = new TopicsService(this);
    this.sections = new SectionsService(this);
    this.suggestedSearches = new SuggestedSearchesService(this);
    this.holidays = new HolidaysService(this);
    this.effectiveDates = new EffectiveDatesService(this);
    this.issues = new IssuesService(this);
    this.images = new ImagesService(this);
    this.categoryCounts = new CategoryCountsService(this);
    this.siteNotifications = new SiteNotificationsService(this);
    this.documentation = new DocumentationService(this);
    this.clippings = new ClippingsService(this);
  }
}
