type DemoPayload = Record<string, unknown>;

type DemoEvent = {
  event_type: string;
  module: string;
  timestamp: string;
  correlation_id: string;
  payload: DemoPayload;
};

type DemoRunState = {
  step: number;
  sent_events: Array<{
    event_type: string;
    module: string;
    timestamp: string;
    payload: DemoPayload;
  }>;
  scratchpad: Array<{
    thought: string;
    action: DemoPayload;
    observation: string;
  }>;
  tool_log: Array<{
    tool: string;
    status: string;
    duration_ms: number;
  }>;
  errors: string[];
  evaluation: {
    score: number;
    reasoning: string;
    status: string;
  };
};

type DemoRun = {
  run_id: string;
  correlation_id: string;
  objective: string;
  status: string;
  created_at: string;
  updated_at: string;
  state: DemoRunState;
};

type DemoState = {
  runs: DemoRun[];
  events: DemoEvent[];
  config: Record<string, unknown>;
};

type DemoRequestBody = {
  updates?: DemoPayload;
  objective?: string;
  correlation_id?: string;
  lead?: {
    company_data?: {
      name?: string;
    };
  };
};

const jsonHeaders = { "Content-Type": "application/json" };

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const isoNow = () => new Date().toISOString();

const demoState: DemoState = {
  runs: [
    {
      run_id: "demo-run-001",
      correlation_id: "demo-correlation-001",
      objective: "Launch a warm outbound sequence for Acme Logistics",
      status: "completed",
      created_at: isoNow(),
      updated_at: isoNow(),
      state: {
        step: 4,
        sent_events: [],
        scratchpad: [],
        tool_log: [],
        errors: [],
        evaluation: {
          score: 91,
          reasoning: "Demo run completed successfully.",
          status: "passed",
        },
      },
    },
  ],
  events: [
    {
      event_type: "lead_ingested",
      module: "inject",
      timestamp: isoNow(),
      correlation_id: "demo-correlation-001",
      payload: {
        company_name: "Acme Logistics",
        prospect_name: "Jade Carter",
      },
    },
    {
      event_type: "lead_scored",
      module: "detective",
      timestamp: isoNow(),
      correlation_id: "demo-correlation-001",
      payload: {
        score: 0.91,
        qualification: "high",
      },
    },
    {
      event_type: "message_generated",
      module: "writer",
      timestamp: isoNow(),
      correlation_id: "demo-correlation-001",
      payload: {
        messages: [
          {
            persona_name: "Jade Carter",
            company: "Acme Logistics",
            channel: "email",
            subject: "A quicker way to audit warehouse workflows",
            body: "Hi Jade, I put together a short workflow audit outline for Acme Logistics.",
          },
        ],
      },
    },
  ],
  config: {
    QUALIFICATION_THRESHOLD: 0.6,
    SENDER_COMPANY_NAME: "Atlas DevTools",
    SENDER_ELEVATOR_PITCH: "Ops automation for revenue teams",
    OFFER_NAME: "Workflow Audit",
    OFFER_CTA: "Open to a 15-minute call?",
  },
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: jsonHeaders,
  });
}

function parseBody(init?: RequestInit): unknown {
  if (!init?.body || typeof init.body !== "string") {
    return {};
  }

  try {
    return JSON.parse(init.body);
  } catch {
    return {};
  }
}

function buildTrace(correlationId: string) {
  return demoState.events.filter((event) => event.correlation_id === correlationId);
}

function buildRunState(run: DemoRun) {
  return {
    run_id: run.run_id,
    correlation_id: run.correlation_id,
    objective: run.objective,
    status: run.status,
    created_at: run.created_at,
    updated_at: run.updated_at,
    state: clone(run.state),
  };
}

function createDemoRun(objective: string) {
  const sequence = demoState.runs.length + 1;
  const now = isoNow();
  const run: DemoRun = {
    run_id: `demo-run-${sequence.toString().padStart(3, "0")}`,
    correlation_id: `demo-correlation-${sequence.toString().padStart(3, "0")}`,
    objective,
    status: "awaiting_approval",
    created_at: now,
    updated_at: now,
    state: {
      step: 3,
      sent_events: [
        {
          event_type: "companies_identified",
          module: "detective",
          timestamp: now,
          payload: {
            companies: [
              { name: "Acme Logistics", domain: "acme-logistics.com", industry: "Logistics" },
              { name: "Northstar Freight", domain: "northstarfreight.io", industry: "Freight" },
            ],
          },
        },
        {
          event_type: "personas_identified",
          module: "detective",
          timestamp: now,
          payload: {
            personas: [
              { full_name: "Jade Carter", title: "VP Operations", company_name: "Acme Logistics" },
              { full_name: "Maya Chen", title: "Director of Supply Chain", company_name: "Northstar Freight" },
            ],
          },
        },
        {
          event_type: "message_generated",
          module: "writer",
          timestamp: now,
          payload: {
            messages: [
              {
                persona_name: "Jade Carter",
                company: "Acme Logistics",
                channel: "email",
                subject: "A faster way to audit warehouse workflows",
                body: "Hi Jade, I put together a concise workflow audit for Acme Logistics.",
              },
              {
                persona_name: "Jade Carter",
                company: "Acme Logistics",
                channel: "linkedin",
                body: "Jade, I noticed the ops team at Acme Logistics is scaling fast. I have a short idea that may help.",
              },
            ],
          },
        },
      ],
      scratchpad: [
        { thought: "Inspect company fit.", action: { tool: "detective" }, observation: "Qualified" },
        { thought: "Select target personas.", action: { tool: "persona_ranker" }, observation: "Two personas selected" },
        { thought: "Draft outreach sequence.", action: { tool: "writer" }, observation: "Draft ready" },
      ],
      tool_log: [
        { tool: "detective", status: "success", duration_ms: 710 },
        { tool: "writer", status: "success", duration_ms: 540 },
      ],
      errors: [],
      evaluation: {
        score: 88,
        reasoning: "Demo mission paused for approval with two generated outreach variants.",
        status: "awaiting_approval",
      },
    },
  };

  demoState.runs.unshift(run);
  demoState.events.unshift(
    {
      event_type: "lead_ingested",
      module: "inject",
      timestamp: now,
      correlation_id: run.correlation_id,
      payload: {
        objective,
      },
    },
    {
      event_type: "companies_identified",
      module: "detective",
      timestamp: now,
      correlation_id: run.correlation_id,
      payload: run.state.sent_events[0].payload,
    },
    {
      event_type: "personas_identified",
      module: "detective",
      timestamp: now,
      correlation_id: run.correlation_id,
      payload: run.state.sent_events[1].payload,
    },
    {
      event_type: "message_generated",
      module: "writer",
      timestamp: now,
      correlation_id: run.correlation_id,
      payload: run.state.sent_events[2].payload,
    }
  );

  return run;
}

function updateRunStatus(runId: string, status: string) {
  const run = demoState.runs.find((item) => item.run_id === runId);
  if (!run) {
    return null;
  }

  run.status = status;
  run.updated_at = isoNow();
  run.state = {
    ...run.state,
    evaluation: {
      ...(run.state.evaluation || {}),
      status,
      reasoning:
        status === "completed"
          ? "Demo mission approved and completed."
          : run.state.evaluation?.reasoning || "",
    },
  };

  return run;
}

export async function demoFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = new URL(path, "https://demo.local");
  const { pathname } = url;
  const method = (init?.method || "GET").toUpperCase();

  if (pathname === "/health" && method === "GET") {
    return jsonResponse({ status: "ok", mode: "demo" });
  }

  if (pathname === "/ready" && method === "GET") {
    return jsonResponse({ status: "ready", mode: "demo" });
  }

  if (pathname === "/v1/config" && method === "GET") {
    return jsonResponse(clone(demoState.config));
  }

  if (pathname === "/v1/config/update" && method === "POST") {
    const body = parseBody(init) as DemoRequestBody;
    demoState.config = {
      ...demoState.config,
      ...(body?.updates || {}),
    };
    return jsonResponse({ ok: true, config: clone(demoState.config) });
  }

  if (pathname === "/v1/events" && method === "GET") {
    const limit = Math.max(1, Number(url.searchParams.get("limit") || "50"));
    return jsonResponse({ items: clone(demoState.events).slice(0, limit) });
  }

  if (pathname.startsWith("/v1/events/trace/") && method === "GET") {
    const correlationId = pathname.split("/").pop() || "";
    return jsonResponse(clone(buildTrace(correlationId)));
  }

  if (pathname === "/v1/agent/runs" && method === "GET") {
    return jsonResponse({ items: clone(demoState.runs.map(buildRunState)) });
  }

  if (pathname === "/v1/agent/runs/async" && method === "POST") {
    const body = parseBody(init) as DemoRequestBody;
    const run = createDemoRun(body?.objective || "Demo mission");
    return jsonResponse({
      run_id: run.run_id,
      correlation_id: run.correlation_id,
    });
  }

  const runMatch = pathname.match(/^\/v1\/agent\/runs\/([^/]+)$/);
  if (runMatch && method === "GET") {
    const run = demoState.runs.find((item) => item.run_id === runMatch[1]);
    if (!run) {
      return jsonResponse({ detail: "Run not found" }, 404);
    }
    return jsonResponse(buildRunState(run));
  }

  const resumeMatch = pathname.match(/^\/v1\/agent\/runs\/([^/]+)\/resume$/);
  if (resumeMatch && method === "POST") {
    const run = updateRunStatus(resumeMatch[1], "completed");
    if (!run) {
      return jsonResponse({ detail: "Run not found" }, 404);
    }

    demoState.events.unshift(
      {
        event_type: "message_sent",
        module: "writer",
        timestamp: isoNow(),
        correlation_id: run.correlation_id,
        payload: {
          channel: "email",
          status: "sent",
        },
      }
    );

    return jsonResponse(buildRunState(run));
  }

  if (pathname === "/v1/orchestrate/generate" && method === "POST") {
    const body = parseBody(init) as DemoRequestBody;
    const correlationId = body?.correlation_id || `demo-orchestrate-${demoState.events.length + 1}`;
    const timestamp = isoNow();
    const detective = {
      company_count: 2,
      qualified: true,
      summary: "Demo detective artifact",
    };
    const writer = {
      message_count: 2,
      subject: `Intro for ${body?.lead?.company_data?.name || "target account"}`,
      summary: "Demo writer artifact",
    };

    demoState.events.unshift(
      {
        event_type: "lead_ingested",
        module: "inject",
        timestamp,
        correlation_id: correlationId,
        payload: body?.lead || {},
      },
      {
        event_type: "lead_scored",
        module: "detective",
        timestamp,
        correlation_id: correlationId,
        payload: detective,
      },
      {
        event_type: "message_generated",
        module: "writer",
        timestamp,
        correlation_id: correlationId,
        payload: writer,
      }
    );

    return jsonResponse({
      accepted: true,
      correlation_id: correlationId,
      lead_ingested_event_id: `demo-event-${demoState.events.length}`,
      detective,
      writer,
    });
  }

  return jsonResponse({ detail: `No demo handler for ${method} ${pathname}` }, 404);
}