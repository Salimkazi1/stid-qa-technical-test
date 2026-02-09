import {test, expect} from '@playwright/test'

test('API, should return latest StackOverflow question', async({request}) => {
    const url = new URL("https://api.stackexchange.com/2.3/questions");

    url.searchParams.set("order", "desc");
    url.searchParams.set("sort", "creation");
    url.searchParams.set("site", "stackoverflow");
    url.searchParams.set("pagesize", "1");

    const response = await request.get(url.toString());

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.items)).toBe(true);

    expect(body.items.length).toBeGreaterThan(0);

    //console.log("First question title:", body.items[0].title); vérifie que l'api fonctionne et que le premier item est accessible

    const first = body.items[0];

    expect(typeof first.question_id).toBe("number");
    expect(first.question_id).toBeGreaterThan(0);

    expect(typeof first.title).toBe("string");
    expect(first.title.trim().length).toBeGreaterThan(0);

    expect(typeof first.link).toBe("string");
    expect(first.link).toContain("stackoverflow.com/questions/");

    //Petit débug en console log, mis en commentaire
    // console.log("API Latest:", {
    // id: first.question_id,
    // title: first.title,
    // link: first.link,
    // });

});