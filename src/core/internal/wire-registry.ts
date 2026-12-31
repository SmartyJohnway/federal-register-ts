// GENERATED from contracts/v2-wire-schema.json. Do not edit by hand.
export type Schema = "string"|"number"|"boolean"|"unknown"|"null"|{readonly ref:string}|{readonly literal:readonly (string|number|boolean|null)[]}|{readonly array:Schema}|{readonly map:Schema}|{readonly union:readonly Schema[]}|{readonly object:Readonly<Record<string,Schema>>;readonly required?:readonly string[]};
export type WireModel = {readonly alias:Schema}|{readonly object:Readonly<Record<string,Schema>>;readonly required:readonly string[]};
export interface WireOperation {readonly operation:string;readonly format:"json"|"jsonp"|"csv"|"rss";readonly shape:string;readonly raw_schema:Schema;readonly result_schema:Schema;readonly normalizer:string;readonly payload_schema?:Schema;readonly representation:string}
export const wireModels:Readonly<Record<string,WireModel>> = {
  "AgencyReference": {
    "object": {
      "raw_name": "string",
      "name": {
        "union": [
          "string",
          "null"
        ]
      },
      "id": {
        "union": [
          "number",
          "null"
        ]
      },
      "url": {
        "union": [
          "string",
          "null"
        ]
      },
      "json_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "parent_id": {
        "union": [
          "number",
          "null"
        ]
      },
      "slug": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "DocumentCfrReference": {
    "object": {
      "title": {
        "union": [
          "number",
          "null"
        ]
      },
      "part": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "chapter": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "citation_url": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "DocumentPresidentRef": {
    "object": {
      "name": "string",
      "identifier": "string"
    },
    "required": []
  },
  "PageViewStats": {
    "object": {
      "count": "number",
      "last_updated": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "ImageVariantMetadata": {
    "object": {
      "content_type": {
        "union": [
          "string",
          "null"
        ]
      },
      "height": {
        "union": [
          "number",
          "null"
        ]
      },
      "identifier": "string",
      "sha": {
        "union": [
          "string",
          "null"
        ]
      },
      "size": {
        "union": [
          "number",
          "null"
        ]
      },
      "url": "string",
      "width": {
        "union": [
          "number",
          "null"
        ]
      }
    },
    "required": []
  },
  "AgencyLogo": {
    "object": {
      "thumb_url": "string",
      "small_url": "string",
      "medium_url": "string"
    },
    "required": []
  },
  "AgencyLetterRef": {
    "object": {
      "title": "string",
      "url": "string"
    },
    "required": []
  },
  "RegulatoryPlanInfo": {
    "object": {
      "xml_url": "string",
      "issue": {
        "union": [
          "string",
          "null"
        ]
      },
      "title": {
        "union": [
          "string",
          "null"
        ]
      },
      "priority_category": {
        "union": [
          "string",
          "null"
        ]
      },
      "html_url": "string"
    },
    "required": []
  },
  "RegulationsGovSupportingDocument": {
    "object": {
      "title": {
        "union": [
          "string",
          "null"
        ]
      },
      "document_id": "string"
    },
    "required": []
  },
  "RegulationsGovCommentDocument": {
    "object": {
      "allow_late_comments": {
        "union": [
          "boolean",
          "null"
        ]
      },
      "comment_count": {
        "union": [
          "number",
          "null"
        ]
      },
      "comment_end_date": {
        "union": [
          "string",
          "null"
        ]
      },
      "comment_start_date": {
        "union": [
          "string",
          "null"
        ]
      },
      "comment_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "id": "string",
      "regulations_dot_gov_open_for_comment": {
        "union": [
          "boolean",
          "null"
        ]
      },
      "updated_at": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "RegulatoryPlanRef": {
    "object": {
      "html_url": "string",
      "title": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "RegulationsGovDocket": {
    "object": {
      "agency_name": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "id": "string",
      "title": {
        "union": [
          "string",
          "null"
        ]
      },
      "supporting_documents": {
        "array": {
          "ref": "RegulationsGovSupportingDocument"
        }
      },
      "supporting_documents_count": {
        "union": [
          "number",
          "null"
        ]
      },
      "documents": {
        "array": {
          "ref": "RegulationsGovCommentDocument"
        }
      }
    },
    "required": []
  },
  "RegulationsGovInfo": {
    "object": {
      "document_id": "string",
      "comments_count": {
        "union": [
          "number",
          "null"
        ]
      },
      "agency_id": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "checked_regulationsdotgov_at": "string",
      "docket_id": "string",
      "regulation_id_number": {
        "union": [
          "string",
          "null"
        ]
      },
      "title": {
        "union": [
          "string",
          "null"
        ]
      },
      "comments_url": "string",
      "supporting_documents_count": {
        "union": [
          "number",
          "null"
        ]
      },
      "supporting_documents": {
        "array": {
          "ref": "RegulationsGovSupportingDocument"
        }
      },
      "regulatory_plan": {
        "union": [
          {
            "ref": "RegulatoryPlanRef"
          },
          "null"
        ]
      }
    },
    "required": []
  },
  "AmendatoryInstructions": {
    "object": {
      "instructions": {
        "array": "string"
      },
      "count": "number"
    },
    "required": []
  },
  "CfrTopic": {
    "object": {
      "cfr_title": {
        "union": [
          "number",
          "null"
        ]
      },
      "cfr_part": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "cfr_chapter": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "topics": {
        "array": "string"
      }
    },
    "required": []
  },
  "RelatedDocument": {
    "object": {
      "document_number": {
        "union": [
          "string",
          "null"
        ]
      },
      "relationship_type": "string",
      "html_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "action": {
        "union": [
          "string",
          "null"
        ]
      },
      "publication_date": "string",
      "title": "string",
      "docket_number": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "DocumentRecord": {
    "object": {
      "abstract": {
        "union": [
          "string",
          "null"
        ]
      },
      "action": {
        "union": [
          "string",
          "null"
        ]
      },
      "agencies": {
        "array": {
          "ref": "AgencyReference"
        }
      },
      "agency_names": {
        "array": "string"
      },
      "amendatory_instructions": {
        "union": [
          {
            "ref": "AmendatoryInstructions"
          },
          "null"
        ]
      },
      "body_html_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "cfr_references": {
        "array": {
          "ref": "DocumentCfrReference"
        }
      },
      "cfr_topics": {
        "union": [
          {
            "array": {
              "ref": "CfrTopic"
            }
          },
          "null"
        ]
      },
      "citation": {
        "union": [
          "string",
          "null"
        ]
      },
      "comment_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "comments_close_on": {
        "union": [
          "string",
          "null"
        ]
      },
      "correction_of": {
        "union": [
          "string",
          "null"
        ]
      },
      "corrections": {
        "array": "string"
      },
      "dates": {
        "union": [
          "string",
          "null"
        ]
      },
      "disposition_notes": {
        "union": [
          "string",
          "null"
        ]
      },
      "docket_id": {
        "union": [
          "string",
          {
            "array": "string"
          },
          "null"
        ]
      },
      "docket_ids": {
        "array": "string"
      },
      "dockets": {
        "union": [
          {
            "array": {
              "union": [
                {
                  "ref": "RegulationsGovDocket"
                },
                "string"
              ]
            }
          },
          "null"
        ]
      },
      "document_number": {
        "union": [
          "string",
          "null"
        ]
      },
      "effective_on": {
        "union": [
          "string",
          "null"
        ]
      },
      "end_page": {
        "union": [
          "number",
          "null"
        ]
      },
      "excerpts": {
        "union": [
          "string",
          "null"
        ]
      },
      "executive_order_notes": {
        "union": [
          "string",
          "null"
        ]
      },
      "executive_order_number": {
        "union": [
          "string",
          "null"
        ]
      },
      "explanation": "unknown",
      "full_text_xml_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "html_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "images": {
        "union": [
          {
            "map": {
              "map": "string"
            }
          },
          "null"
        ]
      },
      "images_metadata": {
        "union": [
          {
            "map": {
              "map": {
                "ref": "ImageVariantMetadata"
              }
            }
          },
          "null"
        ]
      },
      "json_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "mods_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "not_received_for_publication": {
        "union": [
          "boolean",
          "null"
        ]
      },
      "page_length": {
        "union": [
          "number",
          "null"
        ]
      },
      "page_views": {
        "union": [
          {
            "ref": "PageViewStats"
          },
          "null"
        ]
      },
      "pdf_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "president": {
        "union": [
          {
            "ref": "DocumentPresidentRef"
          },
          "null"
        ]
      },
      "presidential_document_number": {
        "union": [
          "string",
          "null"
        ]
      },
      "proclamation_number": {
        "union": [
          "string",
          "null"
        ]
      },
      "public_inspection_pdf_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "publication_date": {
        "union": [
          "string",
          "null"
        ]
      },
      "raw_text_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "regulation_id_number_info": {
        "union": [
          {
            "map": {
              "union": [
                {
                  "ref": "RegulatoryPlanInfo"
                },
                "null"
              ]
            }
          },
          "null"
        ]
      },
      "regulation_id_numbers": {
        "array": "string"
      },
      "regulations_dot_gov_info": {
        "union": [
          {
            "ref": "RegulationsGovInfo"
          },
          "null"
        ]
      },
      "regulations_dot_gov_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "related_documents": {
        "union": [
          {
            "map": {
              "array": {
                "ref": "RelatedDocument"
              }
            }
          },
          "null"
        ]
      },
      "significant": {
        "union": [
          "boolean",
          "null"
        ]
      },
      "signing_date": {
        "union": [
          "string",
          "null"
        ]
      },
      "start_page": {
        "union": [
          "number",
          "null"
        ]
      },
      "subtype": {
        "union": [
          "string",
          "null"
        ]
      },
      "title": "string",
      "toc_doc": {
        "union": [
          "string",
          "null"
        ]
      },
      "toc_subject": {
        "union": [
          "string",
          "null"
        ]
      },
      "topics": {
        "array": "string"
      },
      "type": "string",
      "volume": {
        "union": [
          "number",
          "null"
        ]
      }
    },
    "required": []
  },
  "PublicInspectionRecord": {
    "object": {
      "agencies": {
        "array": {
          "ref": "AgencyReference"
        }
      },
      "agency_letters": {
        "array": {
          "ref": "AgencyLetterRef"
        }
      },
      "agency_names": {
        "union": [
          {
            "array": "string"
          },
          "null"
        ]
      },
      "docket_numbers": {
        "array": "string"
      },
      "document_number": "string",
      "editorial_note": {
        "union": [
          "string",
          "null"
        ]
      },
      "excerpts": {
        "union": [
          "string",
          "null"
        ]
      },
      "filed_at": {
        "union": [
          "string",
          "null"
        ]
      },
      "filing_type": "string",
      "html_url": "string",
      "json_url": "string",
      "last_public_inspection_issue": {
        "union": [
          "string",
          "null"
        ]
      },
      "num_pages": {
        "union": [
          "number",
          "null"
        ]
      },
      "page_views": {
        "union": [
          {
            "ref": "PageViewStats"
          },
          "null"
        ]
      },
      "pdf_file_name": {
        "union": [
          "string",
          "null"
        ]
      },
      "pdf_file_size": {
        "union": [
          "number",
          "null"
        ]
      },
      "pdf_updated_at": {
        "union": [
          "string",
          "null"
        ]
      },
      "pdf_url": "string",
      "publication_date": {
        "union": [
          "string",
          "null"
        ]
      },
      "raw_text_url": "string",
      "subject_1": {
        "union": [
          "string",
          "null"
        ]
      },
      "subject_2": {
        "union": [
          "string",
          "null"
        ]
      },
      "subject_3": {
        "union": [
          "string",
          "null"
        ]
      },
      "title": "string",
      "toc_doc": "string",
      "toc_subject": "string",
      "type": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "AgencyRecord": {
    "object": {
      "id": "number",
      "parent_id": {
        "union": [
          "number",
          "null"
        ]
      },
      "child_ids": {
        "array": "number"
      },
      "child_slugs": {
        "array": "string"
      },
      "name": "string",
      "short_name": {
        "union": [
          "string",
          "null"
        ]
      },
      "slug": "string",
      "url": "string",
      "agency_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "description": {
        "union": [
          "string",
          "null"
        ]
      },
      "recent_articles_url": "string",
      "logo": {
        "union": [
          {
            "ref": "AgencyLogo"
          },
          "null"
        ]
      },
      "json_url": "string"
    },
    "required": []
  },
  "TopicRecord": {
    "object": {
      "name": "string",
      "slug": "string",
      "url": "string"
    },
    "required": []
  },
  "SearchMetadata": {
    "object": {
      "count": "number",
      "description": "string",
      "is_neural": "boolean",
      "total_pages": "number",
      "next_page_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "previous_page_url": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "DocumentSearchEnvelope": {
    "object": {
      "count": "number",
      "description": "string",
      "is_neural": "boolean",
      "total_pages": "number",
      "next_page_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "previous_page_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "results": {
        "array": {
          "ref": "DocumentRecord"
        }
      }
    },
    "required": []
  },
  "PISearchEnvelope": {
    "object": {
      "count": "number",
      "description": "string",
      "is_neural": "unknown",
      "total_pages": "number",
      "next_page_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "previous_page_url": {
        "union": [
          "string",
          "null"
        ]
      },
      "results": {
        "array": {
          "ref": "PublicInspectionRecord"
        }
      }
    },
    "required": []
  },
  "MultiLookupErrors": {
    "object": {
      "not_found": {
        "array": "string"
      }
    },
    "required": []
  },
  "DocumentBatchEnvelope": {
    "object": {
      "count": "number",
      "results": {
        "array": {
          "ref": "DocumentRecord"
        }
      },
      "errors": {
        "ref": "MultiLookupErrors"
      }
    },
    "required": []
  },
  "PIBatchEnvelope": {
    "object": {
      "count": "number",
      "results": {
        "array": {
          "ref": "PublicInspectionRecord"
        }
      },
      "errors": {
        "ref": "MultiLookupErrors"
      }
    },
    "required": []
  },
  "PIIssueEnvelope": {
    "object": {
      "count": "number",
      "results": {
        "array": {
          "ref": "PublicInspectionRecord"
        }
      },
      "regular_filings_updated_at": {
        "union": [
          "string",
          "null"
        ]
      },
      "special_filings_updated_at": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "AutocompleteItem": {
    "object": {
      "document_number": "unknown",
      "search_term_completion": "unknown",
      "entry_type": "unknown"
    },
    "required": []
  },
  "SearchFilterEntry": {
    "object": {
      "name": "string",
      "label": "string",
      "value": "unknown"
    },
    "required": []
  },
  "SearchRefinementSuggestion": {
    "object": {
      "count": "number",
      "search_conditions": {
        "map": "unknown"
      },
      "search_summary": "string"
    },
    "required": []
  },
  "AgencySearchSuggestion": {
    "object": {
      "agency_short_name": {
        "union": [
          "string",
          "null"
        ]
      },
      "agency_slug": "string",
      "agency_name": "string"
    },
    "required": []
  },
  "IssueSearchSuggestion": {
    "object": {
      "date": "string"
    },
    "required": []
  },
  "PublicInspectionSearchSuggestion": {
    "object": {
      "count": "number"
    },
    "required": []
  },
  "FrCitationSuggestion": {
    "object": {
      "document_numbers": {
        "array": "string"
      },
      "volume": {
        "union": [
          "string",
          "number"
        ]
      },
      "page": {
        "union": [
          "string",
          "number"
        ]
      }
    },
    "required": []
  },
  "CfrCitationSuggestion": {
    "object": {
      "title": {
        "union": [
          "string",
          "number"
        ]
      },
      "part": {
        "union": [
          "string",
          "number",
          "null"
        ]
      },
      "section": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "DocumentNumberSuggestion": {
    "object": {
      "document_number": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": []
  },
  "ExplanatorySuggestion": {
    "object": {
      "link_url": "string",
      "text": "string",
      "citation": "string"
    },
    "required": []
  },
  "DocumentSearchSuggestions": {
    "object": {
      "explanatory": {
        "ref": "ExplanatorySuggestion"
      },
      "search_refinement": {
        "ref": "SearchRefinementSuggestion"
      },
      "agency": {
        "ref": "AgencySearchSuggestion"
      },
      "issue": {
        "ref": "IssueSearchSuggestion"
      },
      "public_inspection": {
        "ref": "PublicInspectionSearchSuggestion"
      },
      "citation": {
        "ref": "FrCitationSuggestion"
      },
      "cfr": {
        "ref": "CfrCitationSuggestion"
      },
      "document_number": {
        "ref": "DocumentNumberSuggestion"
      }
    },
    "required": []
  },
  "DocumentSearchDetails": {
    "object": {
      "suggestions": {
        "ref": "DocumentSearchSuggestions"
      },
      "filters": {
        "map": {
          "union": [
            {
              "ref": "SearchFilterEntry"
            },
            {
              "array": {
                "ref": "SearchFilterEntry"
              }
            }
          ]
        }
      }
    },
    "required": []
  },
  "PublicInspectionSearchDetails": {
    "object": {
      "suggestions": {
        "map": "unknown"
      },
      "filters": {
        "map": {
          "union": [
            {
              "ref": "SearchFilterEntry"
            },
            {
              "array": {
                "ref": "SearchFilterEntry"
              }
            }
          ]
        }
      }
    },
    "required": []
  },
  "FacetEntry": {
    "object": {
      "count": "number",
      "name": "string"
    },
    "required": []
  },
  "FieldFacetMap": {
    "alias": {
      "map": {
        "ref": "FacetEntry"
      }
    }
  },
  "PublicInspectionIssueDailyCounts": {
    "object": {
      "last_updated_at": {
        "union": [
          "string",
          "null"
        ]
      },
      "documents": "number",
      "agencies": "number"
    },
    "required": []
  },
  "PublicInspectionIssueDailyBucket": {
    "object": {
      "special_filings": {
        "ref": "PublicInspectionIssueDailyCounts"
      },
      "regular_filings": {
        "ref": "PublicInspectionIssueDailyCounts"
      }
    },
    "required": []
  },
  "PublicInspectionIssueDailyFacetMap": {
    "alias": {
      "map": {
        "ref": "PublicInspectionIssueDailyBucket"
      }
    }
  },
  "PublicInspectionIssueTypeBucket": {
    "object": {
      "special_filings": {
        "ref": "FieldFacetMap"
      },
      "regular_filings": {
        "ref": "FieldFacetMap"
      }
    },
    "required": []
  },
  "PublicInspectionIssueTypeFacetMap": {
    "alias": {
      "map": {
        "ref": "PublicInspectionIssueTypeBucket"
      }
    }
  },
  "TopicCatalogSeeAlsoItem": {
    "object": {
      "name": "string",
      "slug": "string"
    },
    "required": []
  },
  "TopicCatalogItem": {
    "object": {
      "name": "string",
      "slug": "string",
      "see_also": {
        "array": {
          "ref": "TopicCatalogSeeAlsoItem"
        }
      },
      "cfr_references": {
        "array": "unknown"
      },
      "see": {
        "array": "unknown"
      }
    },
    "required": []
  },
  "TopicCatalogCountMeta": {
    "object": {
      "thesaurus": "number",
      "ad_hoc": "number",
      "total": "number"
    },
    "required": []
  },
  "TopicCatalogMeta": {
    "object": {
      "count": {
        "ref": "TopicCatalogCountMeta"
      }
    },
    "required": []
  },
  "TopicCatalogResults": {
    "object": {
      "thesaurus": {
        "array": {
          "ref": "TopicCatalogItem"
        }
      },
      "ad_hoc": {
        "array": {
          "ref": "TopicCatalogItem"
        }
      }
    },
    "required": []
  },
  "TopicCatalogResponse": {
    "object": {
      "meta": {
        "ref": "TopicCatalogMeta"
      },
      "results": {
        "ref": "TopicCatalogResults"
      }
    },
    "required": []
  },
  "SectionSummary": {
    "object": {
      "name": "string"
    },
    "required": []
  },
  "SectionMap": {
    "alias": {
      "map": {
        "ref": "SectionSummary"
      }
    }
  },
  "SuggestedSearchDetail": {
    "object": {
      "description": "string",
      "slug": "string",
      "search_conditions": {
        "map": "unknown"
      },
      "section": "string",
      "title": "string"
    },
    "required": []
  },
  "SuggestedSearchIndexItem": {
    "object": {
      "description": "string",
      "slug": "string",
      "search_conditions": {
        "map": "unknown"
      },
      "section": "string",
      "title": "string",
      "documents_in_last_year": "number",
      "documents_with_open_comment_periods": "number",
      "position": {
        "union": [
          "number",
          "null"
        ]
      }
    },
    "required": []
  },
  "SuggestedSearchIndexMap": {
    "alias": {
      "map": {
        "array": {
          "ref": "SuggestedSearchIndexItem"
        }
      }
    }
  },
  "HolidayMap": {
    "alias": {
      "map": "string"
    }
  },
  "EffectiveDateOutcome": {
    "object": {
      "date": "string",
      "delay_reasons": {
        "array": "string"
      }
    },
    "required": []
  },
  "EffectiveDateSchedule": {
    "alias": {
      "map": {
        "ref": "EffectiveDateOutcome"
      }
    }
  },
  "EffectiveDateMap": {
    "alias": {
      "map": {
        "ref": "EffectiveDateSchedule"
      }
    }
  },
  "IssueTocDocument": {
    "object": {
      "subject_1": "string",
      "subject_2": {
        "union": [
          "string",
          "null"
        ]
      },
      "subject_3": "string",
      "document_numbers": {
        "array": "string"
      }
    },
    "required": []
  },
  "IssueTocCategory": {
    "object": {
      "type": "string",
      "documents": {
        "array": {
          "ref": "IssueTocDocument"
        }
      }
    },
    "required": []
  },
  "IssueTocSeeAlso": {
    "object": {
      "name": "string",
      "slug": "string"
    },
    "required": []
  },
  "IssueTocAgency": {
    "object": {
      "name": "string",
      "slug": "string",
      "see_also": {
        "array": {
          "ref": "IssueTocSeeAlso"
        }
      },
      "document_categories": {
        "array": {
          "ref": "IssueTocCategory"
        }
      }
    },
    "required": []
  },
  "IssueTocMeta": {
    "object": {
      "publication_date": "string"
    },
    "required": []
  },
  "IssueTocNote": {
    "object": {
      "title": "unknown",
      "text": "unknown"
    },
    "required": []
  },
  "IssueToc": {
    "object": {
      "agencies": {
        "array": {
          "ref": "IssueTocAgency"
        }
      },
      "meta": {
        "ref": "IssueTocMeta"
      },
      "note": "unknown"
    },
    "required": []
  },
  "ImageMetadataMap": {
    "alias": {
      "map": {
        "ref": "ImageVariantMetadata"
      }
    }
  },
  "SiteNotificationWire": {
    "object": {
      "id": "unknown",
      "identifier": "unknown",
      "notification_type": "unknown",
      "description": "unknown",
      "active": "boolean"
    },
    "required": []
  },
  "OpenApiInfo": {
    "object": {
      "title": "string",
      "version": "string"
    },
    "required": []
  },
  "OpenApiServer": {
    "object": {
      "url": "string"
    },
    "required": []
  },
  "OpenApiComponents": {
    "object": {
      "schemas": {
        "map": "unknown"
      }
    },
    "required": []
  },
  "FederalRegisterOpenApiDocument": {
    "object": {
      "openapi": "string",
      "info": {
        "ref": "OpenApiInfo"
      },
      "servers": {
        "array": {
          "ref": "OpenApiServer"
        }
      },
      "paths": {
        "map": "unknown"
      },
      "components": {
        "ref": "OpenApiComponents"
      }
    },
    "required": []
  },
  "WebClippingFolderRef": {
    "object": {
      "name": "unknown",
      "slug": "unknown"
    },
    "required": []
  },
  "WebClipping": {
    "object": {
      "document_number": "unknown",
      "folder": "unknown"
    },
    "required": []
  },
  "WebFolder": {
    "object": {
      "name": "string",
      "slug": "string",
      "doc_count": "number",
      "documents": {
        "array": "string"
      },
      "document_types": {
        "array": "string"
      }
    },
    "required": []
  },
  "WebClippingsResponse": {
    "object": {
      "clippings": {
        "array": {
          "ref": "WebClipping"
        }
      },
      "folders": {
        "array": {
          "ref": "WebFolder"
        }
      }
    },
    "required": []
  },
  "ApiStatusMessageErrorBody": {
    "object": {
      "status": "number",
      "message": "string"
    },
    "required": [
      "status",
      "message"
    ]
  },
  "SearchValidationErrorBody": {
    "object": {
      "errors": {
        "map": "unknown"
      }
    },
    "required": [
      "errors"
    ]
  },
  "AgencyNotFoundErrorBody": {
    "object": {
      "error": {
        "literal": [
          404
        ]
      }
    },
    "required": [
      "error"
    ]
  },
  "EffectiveDateRangeErrorBody": {
    "object": {
      "error": "string"
    },
    "required": [
      "error"
    ]
  },
  "PublicInspectionIssueConditionErrorBody": {
    "object": {
      "status": {
        "literal": [
          400
        ]
      },
      "error": "string",
      "errors": "string"
    },
    "required": [
      "status"
    ]
  },
  "HttpFailureEvidence": {
    "object": {
      "status": "number",
      "contentType": {
        "union": [
          "string",
          "null"
        ]
      },
      "bodyKind": {
        "literal": [
          "json",
          "text",
          "empty"
        ]
      },
      "body": "unknown",
      "rawText": {
        "union": [
          "string",
          "null"
        ]
      }
    },
    "required": [
      "status",
      "contentType",
      "bodyKind",
      "body",
      "rawText"
    ]
  },
  "TransportAttempt": {
    "object": {
      "attempt": "number",
      "status": "number",
      "elapsedMs": "number",
      "retryDelayMs": "number",
      "outcome": {
        "literal": [
          "response",
          "aborted",
          "timeout",
          "budget",
          "transport_failure",
          "response_limit"
        ]
      }
    },
    "required": [
      "attempt",
      "elapsedMs",
      "outcome"
    ]
  },
  "DecodedTextDiagnostic": {
    "object": {
      "representation": {
        "literal": [
          "UTF8_REENCODED_RESPONSE_TEXT"
        ]
      },
      "utf8Bytes": "number",
      "codeUnits": "number",
      "sha256": {
        "union": [
          "string",
          "null"
        ]
      },
      "preview": "string",
      "truncated": "boolean",
      "redaction": {
        "literal": [
          "STRUCTURAL_ONLY"
        ]
      }
    },
    "required": [
      "representation",
      "utf8Bytes",
      "codeUnits",
      "sha256",
      "preview",
      "truncated",
      "redaction"
    ]
  },
  "TransportFailureDetails": {
    "object": {
      "attempts": {
        "array": {
          "ref": "TransportAttempt"
        }
      },
      "stopReason": {
        "literal": [
          "completed",
          "not_retryable",
          "attempt_limit",
          "budget",
          "retry_after_exceeds_cap",
          "retry_after_invalid",
          "aborted",
          "timeout",
          "transport_failure",
          "response_limit"
        ]
      },
      "elapsedMs": "number",
      "headers": {
        "map": "string"
      },
      "diagnostic": {
        "ref": "DecodedTextDiagnostic"
      },
      "operationOutcome": {
        "literal": [
          "request_validation",
          "upstream_404",
          "upstream_http",
          "response_anomaly",
          "transport_aborted",
          "transport_timeout",
          "transport_budget",
          "response_limit",
          "unknown"
        ]
      }
    },
    "required": [
      "attempts",
      "stopReason",
      "elapsedMs"
    ]
  }
};
export const wireOperations:Readonly<Record<string,WireOperation>> = {
  "agencies.find": {
    "operation": "agencies.find",
    "format": "json",
    "shape": "agency",
    "raw_schema": {
      "ref": "AgencyRecord"
    },
    "result_schema": {
      "ref": "AgencyRecord"
    },
    "payload_schema": {
      "ref": "AgencyRecord"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "agencies.findJsonp": {
    "operation": "agencies.findJsonp",
    "format": "jsonp",
    "shape": "agency",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "AgencyRecord"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "agencies.findMany": {
    "operation": "agencies.findMany",
    "format": "json",
    "shape": "agency-array",
    "raw_schema": {
      "union": [
        {
          "array": {
            "ref": "AgencyRecord"
          }
        },
        {
          "ref": "AgencyRecord"
        }
      ]
    },
    "result_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "payload_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "normalizer": "agency_array_or_single",
    "representation": "json"
  },
  "agencies.findManyJsonp": {
    "operation": "agencies.findManyJsonp",
    "format": "jsonp",
    "shape": "agency-array",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "union": [
        {
          "array": {
            "ref": "AgencyRecord"
          }
        },
        {
          "ref": "AgencyRecord"
        }
      ]
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "agencies.list": {
    "operation": "agencies.list",
    "format": "json",
    "shape": "agency-array",
    "raw_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "result_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "payload_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "agencies.listJsonp": {
    "operation": "agencies.listJsonp",
    "format": "jsonp",
    "shape": "agency-array",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "agencies.suggestions": {
    "operation": "agencies.suggestions",
    "format": "json",
    "shape": "agency-array",
    "raw_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "result_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "payload_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "agencies.suggestionsJsonp": {
    "operation": "agencies.suggestionsJsonp",
    "format": "jsonp",
    "shape": "agency-array",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "array": {
        "ref": "AgencyRecord"
      }
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "categoryCounts.documentTypeCsv": {
    "operation": "categoryCounts.documentTypeCsv",
    "format": "csv",
    "shape": "csv",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "category_report_csv"
  },
  "categoryCounts.pageCountCsv": {
    "operation": "categoryCounts.pageCountCsv",
    "format": "csv",
    "shape": "csv",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "category_report_csv"
  },
  "clippings.current": {
    "operation": "clippings.current",
    "format": "json",
    "shape": "clippings",
    "raw_schema": {
      "ref": "WebClippingsResponse"
    },
    "result_schema": {
      "ref": "WebClippingsResponse"
    },
    "payload_schema": {
      "ref": "WebClippingsResponse"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documentation.fetchOpenApi": {
    "operation": "documentation.fetchOpenApi",
    "format": "json",
    "shape": "openapi",
    "raw_schema": {
      "ref": "FederalRegisterOpenApiDocument"
    },
    "result_schema": {
      "ref": "FederalRegisterOpenApiDocument"
    },
    "payload_schema": {
      "ref": "FederalRegisterOpenApiDocument"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documentation.fetchOpenApiJsonp": {
    "operation": "documentation.fetchOpenApiJsonp",
    "format": "jsonp",
    "shape": "openapi",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FederalRegisterOpenApiDocument"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.autocomplete": {
    "operation": "documents.autocomplete",
    "format": "json",
    "shape": "autocomplete",
    "raw_schema": {
      "array": {
        "ref": "AutocompleteItem"
      }
    },
    "result_schema": {
      "array": {
        "ref": "AutocompleteItem"
      }
    },
    "payload_schema": {
      "array": {
        "ref": "AutocompleteItem"
      }
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.autocompleteJsonp": {
    "operation": "documents.autocompleteJsonp",
    "format": "jsonp",
    "shape": "autocomplete",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "array": {
        "ref": "AutocompleteItem"
      }
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.agency": {
    "operation": "documents.facets.agency",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.agencyJsonp": {
    "operation": "documents.facets.agencyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.daily": {
    "operation": "documents.facets.daily",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.dailyJsonp": {
    "operation": "documents.facets.dailyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.monthly": {
    "operation": "documents.facets.monthly",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.monthlyJsonp": {
    "operation": "documents.facets.monthlyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.quarterly": {
    "operation": "documents.facets.quarterly",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.quarterlyJsonp": {
    "operation": "documents.facets.quarterlyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.section": {
    "operation": "documents.facets.section",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.sectionJsonp": {
    "operation": "documents.facets.sectionJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.subtype": {
    "operation": "documents.facets.subtype",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.subtypeJsonp": {
    "operation": "documents.facets.subtypeJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.topic": {
    "operation": "documents.facets.topic",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.topicJsonp": {
    "operation": "documents.facets.topicJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.type": {
    "operation": "documents.facets.type",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.typeJsonp": {
    "operation": "documents.facets.typeJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.weekly": {
    "operation": "documents.facets.weekly",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.weeklyJsonp": {
    "operation": "documents.facets.weeklyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.facets.yearly": {
    "operation": "documents.facets.yearly",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.facets.yearlyJsonp": {
    "operation": "documents.facets.yearlyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.find": {
    "operation": "documents.find",
    "format": "json",
    "shape": "document",
    "raw_schema": {
      "ref": "DocumentRecord"
    },
    "result_schema": {
      "ref": "DocumentRecord"
    },
    "payload_schema": {
      "ref": "DocumentRecord"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.findByCitation": {
    "operation": "documents.findByCitation",
    "format": "json",
    "shape": "document-batch",
    "raw_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "result_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "payload_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "normalizer": "identity_citation_count_results_required",
    "representation": "json"
  },
  "documents.findByCitationJsonp": {
    "operation": "documents.findByCitationJsonp",
    "format": "jsonp",
    "shape": "document-batch",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "union": [
        {
          "ref": "DocumentBatchEnvelope"
        },
        {
          "ref": "DocumentRecord"
        }
      ]
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.findCsv": {
    "operation": "documents.findCsv",
    "format": "csv",
    "shape": "csv",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "rectangular_csv"
  },
  "documents.findJsonp": {
    "operation": "documents.findJsonp",
    "format": "jsonp",
    "shape": "document",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "DocumentRecord"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.findMany": {
    "operation": "documents.findMany",
    "format": "json",
    "shape": "document-batch",
    "raw_schema": {
      "union": [
        {
          "ref": "DocumentBatchEnvelope"
        },
        {
          "ref": "DocumentRecord"
        }
      ]
    },
    "result_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "payload_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "normalizer": "batch_envelope_or_single",
    "representation": "json"
  },
  "documents.findManyByCitation": {
    "operation": "documents.findManyByCitation",
    "format": "json",
    "shape": "document-batch",
    "raw_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "result_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "payload_schema": {
      "ref": "DocumentBatchEnvelope"
    },
    "normalizer": "identity_citation_count_results_required",
    "representation": "json"
  },
  "documents.findManyByCitationJsonp": {
    "operation": "documents.findManyByCitationJsonp",
    "format": "jsonp",
    "shape": "document-batch",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "union": [
        {
          "ref": "DocumentBatchEnvelope"
        },
        {
          "ref": "DocumentRecord"
        }
      ]
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.findManyJsonp": {
    "operation": "documents.findManyJsonp",
    "format": "jsonp",
    "shape": "document-batch",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "union": [
        {
          "ref": "DocumentBatchEnvelope"
        },
        {
          "ref": "DocumentRecord"
        }
      ]
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.search": {
    "operation": "documents.search",
    "format": "json",
    "shape": "document-search",
    "raw_schema": {
      "ref": "DocumentSearchEnvelope"
    },
    "result_schema": {
      "ref": "DocumentSearchEnvelope"
    },
    "payload_schema": {
      "ref": "DocumentSearchEnvelope"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.searchCsv": {
    "operation": "documents.searchCsv",
    "format": "csv",
    "shape": "csv",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "rectangular_csv"
  },
  "documents.searchDetails": {
    "operation": "documents.searchDetails",
    "format": "json",
    "shape": "search-details",
    "raw_schema": {
      "ref": "DocumentSearchDetails"
    },
    "result_schema": {
      "ref": "DocumentSearchDetails"
    },
    "payload_schema": {
      "ref": "DocumentSearchDetails"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "documents.searchDetailsJsonp": {
    "operation": "documents.searchDetailsJsonp",
    "format": "jsonp",
    "shape": "search-details",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "DocumentSearchDetails"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "documents.searchJsonp": {
    "operation": "documents.searchJsonp",
    "format": "jsonp",
    "shape": "document-search",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "DocumentSearchEnvelope"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_bare_allowed_candidate"
  },
  "documents.searchRss": {
    "operation": "documents.searchRss",
    "format": "rss",
    "shape": "rss",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "rss_xml_text"
  },
  "effectiveDates.calculate": {
    "operation": "effectiveDates.calculate",
    "format": "json",
    "shape": "effective-date-map",
    "raw_schema": {
      "ref": "EffectiveDateMap"
    },
    "result_schema": {
      "ref": "EffectiveDateMap"
    },
    "payload_schema": {
      "ref": "EffectiveDateMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "effectiveDates.calculateJsonp": {
    "operation": "effectiveDates.calculateJsonp",
    "format": "jsonp",
    "shape": "effective-date-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "EffectiveDateMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "holidays.list": {
    "operation": "holidays.list",
    "format": "json",
    "shape": "holiday-map",
    "raw_schema": {
      "ref": "HolidayMap"
    },
    "result_schema": {
      "ref": "HolidayMap"
    },
    "payload_schema": {
      "ref": "HolidayMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "holidays.listJsonp": {
    "operation": "holidays.listJsonp",
    "format": "jsonp",
    "shape": "holiday-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "HolidayMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "images.find": {
    "operation": "images.find",
    "format": "json",
    "shape": "image-map",
    "raw_schema": {
      "ref": "ImageMetadataMap"
    },
    "result_schema": {
      "ref": "ImageMetadataMap"
    },
    "payload_schema": {
      "ref": "ImageMetadataMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "images.findJsonp": {
    "operation": "images.findJsonp",
    "format": "jsonp",
    "shape": "image-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "ImageMetadataMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "issues.current": {
    "operation": "issues.current",
    "format": "json",
    "shape": "issue-toc",
    "raw_schema": {
      "ref": "IssueToc"
    },
    "result_schema": {
      "ref": "IssueToc"
    },
    "payload_schema": {
      "ref": "IssueToc"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "issues.currentJsonp": {
    "operation": "issues.currentJsonp",
    "format": "jsonp",
    "shape": "issue-toc",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "IssueToc"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_bare_allowed_candidate"
  },
  "issues.find": {
    "operation": "issues.find",
    "format": "json",
    "shape": "issue-toc",
    "raw_schema": {
      "ref": "IssueToc"
    },
    "result_schema": {
      "ref": "IssueToc"
    },
    "payload_schema": {
      "ref": "IssueToc"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "issues.findJsonp": {
    "operation": "issues.findJsonp",
    "format": "jsonp",
    "shape": "issue-toc",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "IssueToc"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.availableOn": {
    "operation": "publicInspection.availableOn",
    "format": "json",
    "shape": "pi-issue",
    "raw_schema": {
      "ref": "PIIssueEnvelope"
    },
    "result_schema": {
      "ref": "PIIssueEnvelope"
    },
    "payload_schema": {
      "ref": "PIIssueEnvelope"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.availableOnJsonp": {
    "operation": "publicInspection.availableOnJsonp",
    "format": "jsonp",
    "shape": "pi-issue",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PIIssueEnvelope"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.current": {
    "operation": "publicInspection.current",
    "format": "json",
    "shape": "pi-issue",
    "raw_schema": {
      "ref": "PIIssueEnvelope"
    },
    "result_schema": {
      "ref": "PIIssueEnvelope"
    },
    "payload_schema": {
      "ref": "PIIssueEnvelope"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.currentCsv": {
    "operation": "publicInspection.currentCsv",
    "format": "csv",
    "shape": "csv",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "rectangular_csv"
  },
  "publicInspection.currentJsonp": {
    "operation": "publicInspection.currentJsonp",
    "format": "jsonp",
    "shape": "pi-issue",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PIIssueEnvelope"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.facets.agencies": {
    "operation": "publicInspection.facets.agencies",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.facets.agenciesJsonp": {
    "operation": "publicInspection.facets.agenciesJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.facets.agency": {
    "operation": "publicInspection.facets.agency",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.facets.agencyJsonp": {
    "operation": "publicInspection.facets.agencyJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.facets.type": {
    "operation": "publicInspection.facets.type",
    "format": "json",
    "shape": "facet-count-map",
    "raw_schema": {
      "ref": "FieldFacetMap"
    },
    "result_schema": {
      "ref": "FieldFacetMap"
    },
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.facets.typeJsonp": {
    "operation": "publicInspection.facets.typeJsonp",
    "format": "jsonp",
    "shape": "facet-count-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "FieldFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.find": {
    "operation": "publicInspection.find",
    "format": "json",
    "shape": "pi-document",
    "raw_schema": {
      "ref": "PublicInspectionRecord"
    },
    "result_schema": {
      "ref": "PublicInspectionRecord"
    },
    "payload_schema": {
      "ref": "PublicInspectionRecord"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.findJsonp": {
    "operation": "publicInspection.findJsonp",
    "format": "jsonp",
    "shape": "pi-document",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PublicInspectionRecord"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.findMany": {
    "operation": "publicInspection.findMany",
    "format": "json",
    "shape": "pi-batch",
    "raw_schema": {
      "union": [
        {
          "ref": "PIBatchEnvelope"
        },
        {
          "ref": "PublicInspectionRecord"
        }
      ]
    },
    "result_schema": {
      "ref": "PIBatchEnvelope"
    },
    "payload_schema": {
      "ref": "PIBatchEnvelope"
    },
    "normalizer": "batch_envelope_or_single",
    "representation": "json"
  },
  "publicInspection.findManyJsonp": {
    "operation": "publicInspection.findManyJsonp",
    "format": "jsonp",
    "shape": "pi-batch",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "union": [
        {
          "ref": "PIBatchEnvelope"
        },
        {
          "ref": "PublicInspectionRecord"
        }
      ]
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.issues.facets.daily": {
    "operation": "publicInspection.issues.facets.daily",
    "format": "json",
    "shape": "pi-daily-facet-map",
    "raw_schema": {
      "ref": "PublicInspectionIssueDailyFacetMap"
    },
    "result_schema": {
      "ref": "PublicInspectionIssueDailyFacetMap"
    },
    "payload_schema": {
      "ref": "PublicInspectionIssueDailyFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.issues.facets.dailyJsonp": {
    "operation": "publicInspection.issues.facets.dailyJsonp",
    "format": "jsonp",
    "shape": "pi-daily-facet-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PublicInspectionIssueDailyFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.issues.facets.type": {
    "operation": "publicInspection.issues.facets.type",
    "format": "json",
    "shape": "pi-type-facet-map",
    "raw_schema": {
      "ref": "PublicInspectionIssueTypeFacetMap"
    },
    "result_schema": {
      "ref": "PublicInspectionIssueTypeFacetMap"
    },
    "payload_schema": {
      "ref": "PublicInspectionIssueTypeFacetMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.issues.facets.typeJsonp": {
    "operation": "publicInspection.issues.facets.typeJsonp",
    "format": "jsonp",
    "shape": "pi-type-facet-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PublicInspectionIssueTypeFacetMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.search": {
    "operation": "publicInspection.search",
    "format": "json",
    "shape": "pi-search",
    "raw_schema": {
      "ref": "PISearchEnvelope"
    },
    "result_schema": {
      "ref": "PISearchEnvelope"
    },
    "payload_schema": {
      "ref": "PISearchEnvelope"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.searchCsv": {
    "operation": "publicInspection.searchCsv",
    "format": "csv",
    "shape": "csv",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "rectangular_csv"
  },
  "publicInspection.searchDetails": {
    "operation": "publicInspection.searchDetails",
    "format": "json",
    "shape": "search-details",
    "raw_schema": {
      "ref": "PublicInspectionSearchDetails"
    },
    "result_schema": {
      "ref": "PublicInspectionSearchDetails"
    },
    "payload_schema": {
      "ref": "PublicInspectionSearchDetails"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "publicInspection.searchDetailsJsonp": {
    "operation": "publicInspection.searchDetailsJsonp",
    "format": "jsonp",
    "shape": "search-details",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PublicInspectionSearchDetails"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.searchJsonp": {
    "operation": "publicInspection.searchJsonp",
    "format": "jsonp",
    "shape": "pi-search",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "PISearchEnvelope"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "publicInspection.searchRss": {
    "operation": "publicInspection.searchRss",
    "format": "rss",
    "shape": "rss",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": "string",
    "normalizer": "raw_text_existing",
    "representation": "rss_xml_text"
  },
  "sections.list": {
    "operation": "sections.list",
    "format": "json",
    "shape": "section-map",
    "raw_schema": {
      "ref": "SectionMap"
    },
    "result_schema": {
      "ref": "SectionMap"
    },
    "payload_schema": {
      "ref": "SectionMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "sections.listJsonp": {
    "operation": "sections.listJsonp",
    "format": "jsonp",
    "shape": "section-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "SectionMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "siteNotifications.find": {
    "operation": "siteNotifications.find",
    "format": "json",
    "shape": "notification",
    "raw_schema": {
      "ref": "SiteNotificationWire"
    },
    "result_schema": {
      "ref": "SiteNotificationWire"
    },
    "payload_schema": {
      "ref": "SiteNotificationWire"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "siteNotifications.findJsonp": {
    "operation": "siteNotifications.findJsonp",
    "format": "jsonp",
    "shape": "notification",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "SiteNotificationWire"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "suggestedSearches.find": {
    "operation": "suggestedSearches.find",
    "format": "json",
    "shape": "suggested-search",
    "raw_schema": {
      "ref": "SuggestedSearchDetail"
    },
    "result_schema": {
      "ref": "SuggestedSearchDetail"
    },
    "payload_schema": {
      "ref": "SuggestedSearchDetail"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "suggestedSearches.findJsonp": {
    "operation": "suggestedSearches.findJsonp",
    "format": "jsonp",
    "shape": "suggested-search",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "SuggestedSearchDetail"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "suggestedSearches.list": {
    "operation": "suggestedSearches.list",
    "format": "json",
    "shape": "suggested-search-map",
    "raw_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "result_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "payload_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "suggestedSearches.listBySections": {
    "operation": "suggestedSearches.listBySections",
    "format": "json",
    "shape": "suggested-search-map",
    "raw_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "result_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "payload_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "suggestedSearches.listBySectionsJsonp": {
    "operation": "suggestedSearches.listBySectionsJsonp",
    "format": "jsonp",
    "shape": "suggested-search-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "suggestedSearches.listJsonp": {
    "operation": "suggestedSearches.listJsonp",
    "format": "jsonp",
    "shape": "suggested-search-map",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "ref": "SuggestedSearchIndexMap"
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  },
  "topics.list": {
    "operation": "topics.list",
    "format": "json",
    "shape": "topic-catalog",
    "raw_schema": {
      "ref": "TopicCatalogResponse"
    },
    "result_schema": {
      "ref": "TopicCatalogResponse"
    },
    "payload_schema": {
      "ref": "TopicCatalogResponse"
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "topics.suggestions": {
    "operation": "topics.suggestions",
    "format": "json",
    "shape": "topic-array",
    "raw_schema": {
      "array": {
        "ref": "TopicRecord"
      }
    },
    "result_schema": {
      "array": {
        "ref": "TopicRecord"
      }
    },
    "payload_schema": {
      "array": {
        "ref": "TopicRecord"
      }
    },
    "normalizer": "identity",
    "representation": "json"
  },
  "topics.suggestionsJsonp": {
    "operation": "topics.suggestionsJsonp",
    "format": "jsonp",
    "shape": "topic-array",
    "raw_schema": "string",
    "result_schema": "string",
    "payload_schema": {
      "array": {
        "ref": "TopicRecord"
      }
    },
    "normalizer": "raw_text_existing",
    "representation": "jsonp_text_wrapper_policy"
  }
};
