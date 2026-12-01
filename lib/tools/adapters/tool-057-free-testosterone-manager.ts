/**
 * Tool #057 — Free Testosterone Manager
 * Layer 3: canonical ToolOutput envelope.
 *
 * The envelope is built by the guarded R6.1 pipeline; this adapter exists only
 * to keep the historical import path stable. It deliberately does NOT build a
 * provenance confidence, a data-quality label or a reference range: none of
 * those is approved for this tool.
 */
export {
  buildFreeTestosteroneOutput,
  calculateFreeTestosteroneOutput,
  toDescriptiveResult,
  FREE_T_RESULT_UNIT,
  type FreeTestosteroneBuildOptions,
} from '@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline';
