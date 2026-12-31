
// Corresponds to federal_register/section.rb

import { Base } from "./base";
import { Client } from "./client";
import { HighlightedDocument } from "./highlighted_document";

/** @deprecated Unvalidated legacy attributes; use the canonical wire model. */
export type ISectionAttributes = Record<string,unknown>;

export class Section extends Base {
  public get name(): unknown { return this.getAttribute("name"); }
  public get slug(): unknown { return this.getAttribute("slug"); }

  // Corresponds to FederalRegister::Section.search
  public static async search(args: Record<string, any> = {}): Promise<Record<string, Section>> {
    const response = await Client.get("/sections", args);
    
    const sections: Record<string, Section> = {};
    for (const sectionName in response) {
      if (response.hasOwnProperty(sectionName)) {
        sections[sectionName] = new Section(response[sectionName]);
      }
    }
    return sections;
  }

  // Corresponds to FederalRegister::Section#highlighted_documents
  public getHighlightedDocuments(): HighlightedDocument[] {
    const highlightedDocsData = this.getAttribute("highlighted_documents");
    if (Array.isArray(highlightedDocsData)) {
      return highlightedDocsData.map(attrs => new HighlightedDocument(attrs));
    }
    return [];
  }
}
