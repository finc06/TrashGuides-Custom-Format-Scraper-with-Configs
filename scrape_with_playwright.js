/**
 * Playwright script to scrape Radarr and Sonarr custom formats from Trash Guides
 * Run with: node scrape_with_playwright.js
 *
 * Requirements: npm install playwright
 * Run once: npx playwright install chromium
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URLS = {
  radarr: 'https://trash-guides.info/Radarr/Radarr-collection-of-custom-formats/',
  sonarr: 'https://trash-guides.info/Sonarr/sonarr-collection-of-custom-formats/'
};

async function scrapePage(url, name) {
  console.log(`\nScraping ${name}...`);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000); // Wait for dynamic content

    const formats = await page.evaluate(() => {
      const results = [];

      // Get all copy buttons with data-clipboard-target
      const buttons = Array.from(document.querySelectorAll('button[data-clipboard-target]'));

      buttons.forEach(btn => {
        const targetId = btn.getAttribute('data-clipboard-target');
        if (targetId) {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            const code = targetEl.textContent?.trim();
            if (code) {
              try {
                const parsed = JSON.parse(code);
                if (parsed && parsed.name) {
                  results.push({
                    name: parsed.name,
                    trash_id: parsed.trash_id || null
                  });
                }
              } catch (e) {
                // Not valid JSON, skip
              }
            }
          }
        }
      });

      return results;
    });

    console.log(`Found ${formats.length} custom formats for ${name}`);
    await browser.close();
    return formats;

  } catch (error) {
    console.error(`Error scraping ${name}:`, error.message);
    await browser.close();
    return [];
  }
}

function generateId(name) {
  // Generate a slug-like ID from the name
  return name.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens
    .trim();
}

function saveFormats(radarrFormats, sonarrFormats) {
  const output = {
    scraped: new Date().toISOString(),
    radarr: {
      count: radarrFormats.length,
      formats: radarrFormats
    },
    sonarr: {
      count: sonarrFormats.length,
      formats: sonarrFormats
    },
    total: radarrFormats.length + sonarrFormats.length
  };

  // Save as JSON
  const jsonPath = path.join(__dirname, 'custom_formats.json');
  fs.writeFileSync(jsonPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`\n✓ Saved JSON to: ${jsonPath}`);

  // Save as plain text list
  const txtPath = path.join(__dirname, 'custom_formats_list.txt');
  let txtContent = `Custom Formats from Trash Guides\n`;
  txtContent += `Scraped: ${new Date().toISOString()}\n`;
  txtContent += `Total: ${output.total} formats\n\n`;
  txtContent += `=== RADARR (${radarrFormats.length}) ===\n\n`;
  radarrFormats.forEach(format => {
    txtContent += `${format.trash_id} | ${format.name}\n`;
  });
  txtContent += `\n=== SONARR (${sonarrFormats.length}) ===\n\n`;
  sonarrFormats.forEach(format => {
    txtContent += `${format.trash_id} | ${format.name}\n`;
  });
  fs.writeFileSync(txtPath, txtContent, 'utf8');
  console.log(`✓ Saved TXT to: ${txtPath}`);

  // Save as CSV
  const csvPath = path.join(__dirname, 'custom_formats.csv');
  let csvContent = 'Service,Name,Trash_ID\n';
  radarrFormats.forEach(format => {
    csvContent += `Radarr,"${format.name}",${format.trash_id}\n`;
  });
  sonarrFormats.forEach(format => {
    csvContent += `Sonarr,"${format.name}",${format.trash_id}\n`;
  });
  fs.writeFileSync(csvPath, csvContent, 'utf8');
  console.log(`✓ Saved CSV to: ${csvPath}`);

  return output;
}

// Main execution
async function main() {
  console.log('=== Trash Guides Custom Format Scraper ===\n');
  console.log('This will scrape both Radarr and Sonarr custom formats from Trash Guides.');
  console.log('Please wait while the pages load...\n');

  const radarrFormats = await scrapePage(URLS.radarr, 'Radarr');
  const sonarrFormats = await scrapePage(URLS.sonarr, 'Sonarr');

  const result = saveFormats(radarrFormats, sonarrFormats);

  console.log(`\n=== SUMMARY ===`);
  console.log(`Radarr: ${result.radarr.count} formats`);
  console.log(`Sonarr: ${result.sonarr.count} formats`);
  console.log(`Total: ${result.total} formats`);
  console.log(`\nDone! Check the output files:`);
  console.log(`  - custom_formats.json (full data)`);
  console.log(`  - custom_formats_list.txt (readable list)`);
  console.log(`  - custom_formats.csv (spreadsheet format)`);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
