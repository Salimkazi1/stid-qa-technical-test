import {expect, test} from '@playwright/test';

test('Newest questions @ui', async({page}) => {
    await page.goto("https://stackoverflow.com/questions?tab=Newest");

    //const firstQuestionLink = page.locator("h3 a").first(); ce locator me redirigeait vers des liens du type "current community", présent en h3 caché
    const firstQuestionLink = page.locator("#questions h3 a").first();// #questions évite les éléments cachés
    await expect(firstQuestionLink).toBeVisible({ timeout: 15000 });
    
    const title = await firstQuestionLink.innerText();
    expect(title.length).toBeGreaterThan(0);
    
    const href = await firstQuestionLink.getAttribute("href");
    expect(href).not.toBeNull();

    const fullUrl = new URL(href!, "https://stackoverflow.com").toString(); // !href vérification que le href n'est pas null
    expect(fullUrl).toContain("stackoverflow.com/questions/");

    const match = fullUrl.match(/\/questions\/(\d+)(\/|$)/); //un match avec un regex
    expect(match).not.toBeNull();

    const id = Number(match![1]);
    expect(id).toBeGreaterThan(0);
    //Quelques logs pour le débug
    console.log("Title:", title.trim());
    console.log("URL:", fullUrl);
    console.log("ID:", id);



});