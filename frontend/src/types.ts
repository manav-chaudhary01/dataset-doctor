export type DatasetType = "tabular" | "image";

export type TabularResult = {
  dataset: {
    rows: number;
    columns: number;
    column_names: string[];
    memory_usage_mb: number;
  };
  quality: {
    total_missing_values: number;
    missing_ratio: number;
    duplicate_rows: number;
    duplicate_percentage: number;
    missing_values: Array<{
      column: string;
      missing_count: number;
      missing_percentage: number;
    }>;
    data_types: Array<{
      column: string;
      dtype: string;
      unique_values: number;
    }>;
    constant_columns: string[];
    near_constant_columns: Array<{ column: string; dominant_percentage: number }>;
    high_cardinality_columns: Array<{
      column: string;
      unique_values: number;
      unique_ratio: number;
    }>;
    infinite_values: number;
    highly_skewed_columns: Array<{ column: string; skewness: number }>;
  };
  statistics: Record<
    string,
    { mean: number; median: number; std: number; min: number; max: number; q1: number; q3: number }
  >;
  outliers: Record<
    string,
    {
      method: string;
      outlier_count: number;
      outlier_percentage: number;
      severity: string;
      q1: number;
      q3: number;
      iqr: number;
      lower_bound: number;
      upper_bound: number;
      skewness: number;
      interpretation: string;
    }
  >;
  health_score: number;
  health_breakdown: {
    score: number;
    status: string;
    message: string;
    components: Record<
      string,
      { score: number; maximum: number; penalty: number; maximum_penalty: number; outlier_columns?: number }
    >;
    penalties: Record<string, number>;
  };
  recommendations: Array<{
    severity: string;
    column: string | null;
    problem: string;
    recommendation: string;
  }>;
};