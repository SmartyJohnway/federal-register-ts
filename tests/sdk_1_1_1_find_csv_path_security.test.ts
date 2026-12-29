import { FederalRegisterClient } from "../src/core/client";
import { FederalRegisterRawResponseError } from "../src/core/errors";
import { RequestValidationError } from "../src/request/validation";

describe("P1 F1: findCsv path segment containment (offline mock fetch)", () => {
  const baseUrl = "https://example.test/api/v1";
  const csv = "document_number,title\n2025-12407,Example\n";
  function clientWith(body = csv, status = 200, type = "text/csv") {
    const fetchMock = jest.fn(async (_url: string) =>
      new Response(body, { status, headers: { "content-type": type } })
    );
    const client = new FederalRegisterClient({ baseUrl, fetch: fetchMock as unknown as typeof fetch });
    return { client, fetchMock };
  }

  test.each([
    ["2025-12407", "2025-12407"],
    ["2025/12407", "2025%2F12407"],
    ["2025?format=json", "2025%3Fformat%3Djson"],
    ["2025#fragment", "2025%23fragment"],
    ["2025%2F12407", "2025%252F12407"],
    ["2025 12407", "2025%2012407"],
    ["2025\u201312407", "2025%E2%80%9312407"],
    ["../resource", "..%2Fresource"],
  ])("encodes %s as a single path identifier", async (id, encoded) => {
    const { client, fetchMock } = clientWith();
    await expect(client.documents.findCsv({ documentNumbers: [id] })).resolves.toBe(csv);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(baseUrl + "/documents/" + encoded + ".csv");
  });

  test("only the SDK-supplied separator is literal; projection remains a query", async () => {
    const { client, fetchMock } = clientWith();
    const ids = Object.freeze(["2025/12407", "2026#abc"] as const);
    await expect(client.documents.findCsv({ documentNumbers: ids, fields: ["title", "document_number"] })).resolves.toBe(csv);
    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe("/api/v1/documents/2025%2F12407,2026%23abc.csv");
    expect(url.searchParams.getAll("fields[]")).toEqual(["title", "document_number"]);
    expect(url.hash).toBe("");
    expect(ids).toEqual(["2025/12407", "2026#abc"]);
  });

  test.each(["a,b", ".", "..", "\ud800"])("rejects invalid or ambiguous identifier %s before fetch", async (id) => {
    const { client, fetchMock } = clientWith();
    await expect(client.documents.findCsv({ documentNumbers: [id, "2025-12407"] })).rejects.toBeInstanceOf(RequestValidationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("retains original raw 404 error class and status evidence", async () => {
    const { client, fetchMock } = clientWith("Not Found", 404, "text/plain");
    try {
      await client.documents.findCsv({ documentNumbers: ["missing?x"] });
      throw new Error("expected rejection");
    } catch (err) {
      expect(err).toBeInstanceOf(FederalRegisterRawResponseError);
      expect(err).toMatchObject({ status: 404, bodyKind: "text", rawText: "Not Found" });
    }
    expect(fetchMock).toHaveBeenCalledWith(baseUrl + "/documents/missing%3Fx.csv");
  });
});
