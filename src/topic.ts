
// Corresponds to federal_register/topic.rb

import { Base } from "./base";
import { Client } from "./client";

/** @deprecated Unvalidated legacy attributes; use the canonical wire model. */
export type ITopicAttributes = Record<string,unknown>;

export class Topic extends Base {
  public get name(): unknown { return this.getAttribute("name"); }
  public get slug(): unknown { return this.getAttribute("slug"); }
  public get url(): unknown { return this.getAttribute("url"); }

  // Corresponds to FederalRegister::Topic.suggestions
  public static async suggestions(args: Record<string, any> = {}): Promise<Topic[]> {
    const response = await Client.get("/topics/suggestions", args);
    return response.map((hsh: Record<string, any>) => new Topic(hsh, { full: true }));
  }
}
