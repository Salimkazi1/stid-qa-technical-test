import { test, expect } from "@playwright/test";

function normalizeTitle(t: string): string {
  return t.trim().replace(/\s+/g, " ");
}

test("E2E - newest question from API matches newest question on UI @ui", async ({ request, page }) => {
  const apiUrl = new URL("https://api.stackexchange.com/2.3/questions");
  apiUrl.searchParams.set("order", "desc");
  apiUrl.searchParams.set("sort", "creation");
  apiUrl.searchParams.set("site", "stackoverflow");
  apiUrl.searchParams.set("pagesize", "1");

  const getNewestQuestionFromApi = async () => {
    const res = await request.get(apiUrl.toString());
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeGreaterThan(0);

    const q = body.items[0];
    expect(typeof q.question_id).toBe("number");
    expect(typeof q.title).toBe("string");
    expect(typeof q.link).toBe("string");

    return {
      id: q.question_id as number,
      title: q.title as string,
      link: q.link as string,
    };
  };

  const getNewestQuestionFromUi = async () => {
    await page.goto("https://stackoverflow.com/questions?tab=Newest", { waitUntil: "domcontentloaded" });

    const firstLink = page.locator('#questions h3 a').first();
    await expect(firstLink).toBeVisible();

    const title = (await firstLink.innerText()).trim();
    expect(title.length).toBeGreaterThan(0);

    const href = await firstLink.getAttribute("href");
    expect(href).not.toBeNull();

    const fullUrl = new URL(href!, "https://stackoverflow.com").toString();
    const m = fullUrl.match(/\/questions\/(\d+)(\/|$)/);
    expect(m).not.toBeNull();

    const id = Number(m![1]);
    expect(id).toBeGreaterThan(0);

    return { id, title, link: fullUrl };
  };

  // Première tentative
  let apiFirst = await getNewestQuestionFromApi();
  let uiFirst = await getNewestQuestionFromUi();

  console.log("First Attempt", {
    api: { id: apiFirst.id, title: apiFirst.title },
    ui: { id: uiFirst.id, title: uiFirst.title },
  });

  // "Newest" peut changer assez vite au vue des flux de quesitons posées, on mets un retry unique
  if (apiFirst.id !== uiFirst.id) {
    apiFirst = await getNewestQuestionFromApi();
    await page.reload({ waitUntil: "domcontentloaded" });
    uiFirst = await getNewestQuestionFromUi();

    console.log("Retry (second attempt)", {
      api: { id: apiFirst.id, title: apiFirst.title },
      ui: { id: uiFirst.id, title: uiFirst.title },
    });
  }

  // L'identifiant en priorité 
  expect(uiFirst.id).toBe(apiFirst.id);

  // Puis le titre
  expect(normalizeTitle(uiFirst.title)).toBe(normalizeTitle(apiFirst.title));
});
