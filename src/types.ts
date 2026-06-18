export interface CrashDetail {
  crashid: string;
  foreground: "Yes" | "No" | "";
  app_version: string;
  vins: string; // Comma-separated or array
  pin_hash: string;
  occurrences: number;
  ticket_id?: string;
  ticket_title?: string;
  ticket_status?: string;
  ticket_domain?: string;
}

export interface CrashGroupDetail {
  similarity_group_size: number;
  total_occurrences: number;
  details: CrashDetail[];
  CSV_search: string[][];
}

export interface AppCrashSummary {
  total_occurrences: number;
  unique_crashes: number;
  similarity_groups: number;
  info: {
    [errorReason: string]: CrashGroupDetail;
  };
}

export interface CrashTypeSummary {
  total_occurrences: number;
  unique_crashes: number;
  unique_apps: number;
}

export interface TelemetryReport {
  report_date: string;
  ecu: string;
  filter_types: string[];
  similarity_threshold: number;
  sw_version: string;
  sw_data: {
    total_occurrences: number;
    summary: {
      [crashType: string]: CrashTypeSummary;
    };
    data: {
      [crashType: string]: {
        [appPackage: string]: AppCrashSummary;
      };
    };
  };
}

export interface TicketUpdatePayload {
  crashid: string;
  ticket_id?: string;
  ticket_title?: string;
  ticket_status?: string; // e.g. "In Progress", "In Test", "Closed", "New"
  ticket_domain?: string;
}

export interface AIAnalysisResponse {
  crashid: string;
  analysis: {
    rootCause: string;
    reproductionSteps: string[];
    performanceImpact: string;
    recommendedFix: string;
    suggestedJiraLabel: string;
  };
}
