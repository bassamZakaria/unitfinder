import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type Unit = components["schemas"]["UnitOut"];
export type UnitPage = components["schemas"]["UnitPage"];
export type ProjectSummary = components["schemas"]["ProjectSummary"];
export type LeadIn = components["schemas"]["LeadIn"];
export type UnitQuery = NonNullable<paths["/api/units"]["get"]["parameters"]["query"]>;

// Types come from the FastAPI OpenAPI schema (`pnpm contract`), so a backend
// change that breaks the frontend fails `tsc`, not production.
export const api = createClient<paths>({
  baseUrl: window.location.origin,
  fetch: (request) => globalThis.fetch(request), // resolved per call so tests can stub it
});

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const messageOf = (error: unknown): string => {
  const detail = (error as { detail?: unknown } | undefined)?.detail;
  return typeof detail === "string" ? detail : "Request failed";
};

export const fetchUnits = async (query: UnitQuery): Promise<UnitPage> => {
  const { data, error, response } = await api.GET("/api/units", { params: { query } });
  if (!data) throw new ApiError(response.status, messageOf(error));
  return data;
};

export const fetchProjects = async (): Promise<ProjectSummary[]> => {
  const { data, error, response } = await api.GET("/api/projects");
  if (!data) throw new ApiError(response.status, messageOf(error));
  return data;
};

export const registerInterest = async (unitId: number, body: LeadIn) => {
  const { data, error, response } = await api.POST("/api/units/{unit_id}/leads", {
    params: { path: { unit_id: unitId } },
    body,
  });
  if (!data) throw new ApiError(response.status, messageOf(error));
  return { lead: data, alreadyRegistered: response.status === 200 };
};
