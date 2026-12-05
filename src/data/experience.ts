export interface ExperienceEntry {
  /** Job title, or a description of the work where there was no formal title. */
  role: string;
  organisation: string;
  /**
   * Key into the LOGOS map in experience.astro. Omit for no logo. Adding one
   * means dropping the image into src/assets and adding a line to that map.
   */
  logo?: 'iitb' | 'coupa' | 'lgsi';
  /**
   * First month in the role, as `YYYY-MM`. The displayed date range and the
   * tenure beside it ("2y 6m") are both derived from this and `end`, so there
   * is no display string to keep in sync — see `src/lib/tenure.ts`.
   */
  start: string;
  /** Last month in the role, as `YYYY-MM`. Omit while the role is current. */
  end?: string;
  location?: string;
  summary?: string;
  /** Bullet points, one string each. Omit the field entirely if empty. */
  highlights?: string[];
}

/**
 * TODO — one gap left: the LG Soft India summary. The text that was here
 * described the CFILT/IIT Bombay research instead, left over from the entry
 * this replaced, so it has been removed rather than reworded into something
 * invented. Add a sentence on what the internship actually involved.
 *
 * Note your home page bio still says "AI Engineer at Coupa Software" while the
 * title below is "Senior AI Engineer" — worth making those agree.
 */
export const experience: ExperienceEntry[] = [
  {
    role: 'Senior AI Engineer',
    organisation: 'Coupa Software',
    logo: 'coupa',
    start: '2024-07',
    // summary:
    //   'Applied machine learning for enterprise products — taking models from prototype to production.',
    highlights: [
      'Architected and developed an end-to-end microservice platform for centralized evaluation, observability, and experimentation of enterprise AI agents across multiple runtimes. Implemented automatic instrumentation through Django application patching to capture LLM and tool-call traces, spans. Built a configurable, evaluation engine featuring mock API integration, extensible validation frameworks, custom evaluators, and LLM-as-a-Judge scoring, with multiprocessing support for concurrent execution and automated artifact storage on AWS S3. Developed a unified UI enabling real-time performance monitoring, cross-agent observability, system prompt tuning, comparative experimentation, and automated jailbreak testing.',
      'Architected a hierarchical LLM-based agent orchestration framework to coordinate 20–30 enterprise agents through a two-stage global routing mechanism (Level 1 and Level 2), with prompt-based candidate selection, fine-grained agent ranking, and caching.',
      'Developed a lightweight Level0 context-aware router for continuous monitoring of active conversations, dynamically detecting query-agent relevance and triggering global rerouting when follow-up queries fall outside the active agent’s scope. Implemented LLM-driven clarification and follow-up question generation to enhance conversational interactions.',
      'Designed and deployed an end-to-end agentic workflow for automated contract-to-requisition generation, integrating specialized sub-agents for contract data extraction, multi-step Tool orchestration for entity resolution, and Pydantic-based structured requisition generation with frontend rendering. Enabled multi-turn conversational refinement, user-approved submission, and autonomous execution, reducing requisition creation time to 1–2 minutes and achieving a 30× improvement in operational efficiency.',
      'Developed a hybrid rule-based and statistical duplicate invoice detection framework using 70–80 engineered features, risk-sensitive matching thresholds, and fuzzy matching across invoice fields. Implemented graph-based duplicate grouping using connected components, processing nearly 220 million invoices per daily run across a rolling 455-day window.',
    ],
  },
  {
    role: 'AI Developer Intern',
    organisation: 'LG Soft India',
    logo: 'lgsi',
    start: '2023-05',
    end: '2023-07',
    highlights: [
      'Developed and evaluated seq-to-seq models for table-to-text generation on the Rotowire dataset using OpenNMT, achieving near state-of-the-art performance through architectural exploration, hyperparameter optimization, and comprehensive evaluation'
    ],
  },
];
