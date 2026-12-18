import { chromium } from "@playwright/test";

const baseURL = "http://127.0.0.1:3000";
const paths = ["/", "/os"];
const repetitions = 5;

function round(value) {
  return Math.round(value * 10) / 10;
}

async function measure(page, url, reload = false) {
  if (reload) {
    await page.reload({ waitUntil: "load" });
  } else {
    await page.goto(url, { waitUntil: "load" });
  }

  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })
  );

  return page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    const firstPaint = performance
      .getEntriesByType("paint")
      .find((entry) => entry.name === "first-contentful-paint");

    return {
      responseMs: navigation.responseEnd,
      domReadyMs: navigation.domContentLoadedEventEnd,
      loadMs: navigation.loadEventEnd,
      firstContentfulPaintMs: firstPaint?.startTime ?? null,
      transferredBytes:
        navigation.transferSize +
        resources.reduce((total, resource) => total + resource.transferSize, 0),
      resourceCount: resources.length
    };
  });
}

const browser = await chromium.launch({ headless: true });

try {
  for (const path of paths) {
    const samples = [];

    for (let run = 1; run <= repetitions; run++) {
      const context = await browser.newContext({
        viewport: { width: 1366, height: 768 },
        deviceScaleFactor: 1
      });

      try {
        const page = await context.newPage();
        const url = new URL(path, baseURL).toString();
        const cold = await measure(page, url);
        const warm = await measure(page, url, true);

        samples.push({ run, cold, warm });
      } finally {
        await context.close();
      }
    }

    console.log(
      JSON.stringify(
        {
          path,
          browser: "Playwright Chromium",
          viewport: "1366x768",
          repetitions,
          samples: samples.map(({ run, cold, warm }) => ({
            run,
            cold: {
              responseMs: round(cold.responseMs),
              domReadyMs: round(cold.domReadyMs),
              loadMs: round(cold.loadMs),
              firstContentfulPaintMs:
                cold.firstContentfulPaintMs === null
                  ? null
                  : round(cold.firstContentfulPaintMs),
              transferredBytes: cold.transferredBytes,
              resourceCount: cold.resourceCount
            },
            warm: {
              responseMs: round(warm.responseMs),
              domReadyMs: round(warm.domReadyMs),
              loadMs: round(warm.loadMs),
              firstContentfulPaintMs:
                warm.firstContentfulPaintMs === null
                  ? null
                  : round(warm.firstContentfulPaintMs),
              transferredBytes: warm.transferredBytes,
              resourceCount: warm.resourceCount
            }
          }))
        },
        null,
        2
      )
    );
  }
} finally {
  await browser.close();
}
