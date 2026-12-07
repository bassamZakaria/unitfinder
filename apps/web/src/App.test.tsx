import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Unit } from "./api/client";
import { App } from "./App";
import { I18nProvider } from "./i18n";

const unit = (overrides: Partial<Unit>): Unit => ({
  id: 1,
  code: "PR-001",
  project: "Palm Ridge",
  type: "apartment",
  bedrooms: 2,
  area_m2: 120,
  price_egp: 5_000_000,
  delivery_year: 2027,
  status: "available",
  ...overrides,
});

const UNITS = [unit({}), unit({ id: 2, code: "SB-002", project: "Sahel Bay", status: "sold" })];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

let requests: Request[] = [];

beforeEach(() => {
  requests = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (req: Request) => {
      requests.push(req.clone());
      const { pathname } = new URL(req.url);
      if (pathname === "/api/projects") return json([]);
      if (pathname === "/api/units") return json({ items: UNITS, total: 2, page: 1, page_size: 9 });
      if (pathname === "/api/units/1/leads") return json({ id: 7, unit_id: 1 }, 201);
      return json({ detail: "Not found" }, 404);
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

const renderApp = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <I18nProvider>
        <App />
      </I18nProvider>
    </QueryClientProvider>,
  );

test("lists units and disables interest on sold ones", async () => {
  renderApp();
  expect(await screen.findByText("2 units")).toBeInTheDocument();

  const available = screen.getByRole("article", { name: "PR-001" });
  const sold = screen.getByRole("article", { name: "SB-002" });
  expect(within(available).getByRole("button", { name: "I'm interested" })).toBeEnabled();
  expect(within(sold).getByRole("button", { name: "I'm interested" })).toBeDisabled();
});

test("sends filters to the API as query params", async () => {
  renderApp();
  await screen.findByText("2 units");

  await userEvent.click(screen.getByLabelText("Available only"));

  await vi.waitFor(() => {
    const last = new URL(requests.filter((r) => r.url.includes("/api/units")).at(-1)!.url);
    expect(last.searchParams.get("status")).toBe("available");
    expect(last.searchParams.get("page")).toBe("1");
  });
});

test("registers interest in a unit", async () => {
  renderApp();
  const card = await screen.findByRole("article", { name: "PR-001" });
  await userEvent.click(within(card).getByRole("button", { name: "I'm interested" }));

  await userEvent.type(screen.getByLabelText("Full name"), "Mona Adel");
  await userEvent.type(screen.getByLabelText("Phone"), "+201001234567");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(await screen.findByRole("status")).toHaveTextContent("Our sales team will call you soon");
  const lead = requests.find((r) => r.url.endsWith("/api/units/1/leads"))!;
  expect(await lead.json()).toEqual({ name: "Mona Adel", phone: "+201001234567", email: null });
});

test("switches to Arabic and right-to-left", async () => {
  renderApp();
  await screen.findByText("2 units");
  await userEvent.click(screen.getByRole("button", { name: "العربية" }));

  expect(document.documentElement).toHaveAttribute("dir", "rtl");
  expect(screen.getByText("2 وحدة")).toBeInTheDocument();
});
