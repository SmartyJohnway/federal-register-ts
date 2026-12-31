import { encodePathIdentifier } from "./request/path";

// Corresponds to federal_register/agency.rb

import { Base } from "./base";
import { Client } from "./client";

/** @deprecated Unvalidated legacy attributes; use the canonical wire model. */
export type IAgencyAttributes = Record<string,unknown>;

export class Agency extends Base {
  public get agency_url(): unknown { return this.getAttribute("agency_url"); }
  public get child_ids(): unknown { return this.getAttribute("child_ids"); }
  public get description(): unknown { return this.getAttribute("description"); }
  public get json_url(): unknown { return this.getAttribute("json_url"); }
  public get logo(): unknown { return this.getAttribute("logo"); }
  public get name(): unknown { return this.getAttribute("name"); }
  public get raw_name(): unknown { return this.getAttribute("raw_name"); }
  public get recent_articles_url(): unknown { return this.getAttribute("recent_articles_url"); }
  public get short_name(): unknown { return this.getAttribute("short_name"); }
  public get slug(): unknown { return this.getAttribute("slug"); }
  public get url(): unknown { return this.getAttribute("url"); }
  public get id(): number | null | undefined { return this.getAttribute("id", { type: "integer" }); }
  public get parent_id(): number | null | undefined { return this.getAttribute("parent_id", { type: "integer" }); }

  // Corresponds to FederalRegister::Agency.all
  public static async all(options: { fields?: string[] } = {}): Promise<Agency[]> {
    const query: Record<string, any> = {};
    if (options.fields) {
      query.fields = options.fields;
    }
    const response = await Client.get("/agencies.json", query);
    return response.map((hsh: Record<string, any>) => new Agency(hsh, { full: true }));
  }

  // Corresponds to FederalRegister::Agency.find
  public static async find(idOrSlug: string | number, options: { fields?: string[] } = {}): Promise<Agency | Agency[]> {
    const slug = encodePathIdentifier(idOrSlug.toString(), "idOrSlug");
    const query: Record<string, any> = {};
    if (options.fields) {
      query.fields = options.fields;
    }

    const response = await Client.get(`/agencies/${slug}.json`, query);
    
    if (Array.isArray(response)) {
      return response.map((hsh: Record<string, any>) => new Agency(hsh, { full: true }));
    } else {
      return new Agency(response, { full: true });
    }
  }

  // Corresponds to FederalRegister::Agency.suggestions
  public static async suggestions(args: Record<string, any> = {}): Promise<Agency[]> {
    const response = await Client.get("/agencies/suggestions", args);
    return response.map((hsh: Record<string, any>) => new Agency(hsh, { full: true }));
  }

  // Corresponds to FederalRegister::Agency#logo_url
  public logoUrl(size: string): unknown {
    if (this.attributes.logo) {
      return this.attributes.logo[`${size}_url`];
    }
    return undefined;
  }
}
