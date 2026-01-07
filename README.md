# Recyclarr Configs - Plex Optimized

Custom Recyclarr configurations for Radarr and Sonarr with Plex-optimized audio format scoring.

## Overview

This repository contains:
- **Custom format scraper** - Extracts all Trash IDs from TRaSH Guides
- **Plex-optimized configs** - Audio scoring to favor direct-playable formats
- **Multi-instance setup** - Separate configurations for 4K and HD content
- **Anime support** - Specialized settings for anime collections

## Features

### 🎯 Plex Audio Optimization

The configs include custom format scoring that prioritizes audio formats compatible with most Plex clients:

**Penalized (-50 points)** - Lossless formats requiring transcoding:
- TrueHD ATMOS
- DTS X
- DTS-HD MA

**Bonus (+10 points)** - Direct-playable formats:
- AAC
- DD (AC3)

This ensures releases with widely-compatible audio are preferred when quality is otherwise equal, reducing server transcoding load.

### 📺 Multi-Instance Setup

**Radarr:**
- `radarr4k` - UHD/4K movies with UHD Bluray + WEB quality profile
- `radarr` - HD movies with HD Bluray + WEB quality profile + Anime support

**Sonarr:**
- `sonarr4k` - 4K TV series with WEB-2160p quality profile
- `sonarr` - 1080p TV series with WEB-1080p profile + Anime support

### 🎌 Anime Support

Dedicated anime profile with:
- **Dual Audio Priority** (+2000 score) - Strongly prefers dual audio releases
- **Uncensored Content** - Customizable scoring
- **10-bit Video** - Customizable scoring
- **Audio Optimization** - Same Plex-friendly audio scoring applies

## Trash ID Scraper

### What It Does

The `scrape_with_playwright.js` script automatically:
1. Scrapes all custom formats from TRaSH Guides for Radarr and Sonarr
2. Extracts format names and official Trash IDs
3. Saves the data in multiple formats (JSON, TXT, CSV)

### Prerequisites

```bash
npm install playwright
npx playwright install chromium
```

### Usage

```bash
node scrape_with_playwright.js
```

### Output Files

After running, you'll get:

1. **custom_formats.json** - Complete JSON data
   ```json
   {
     "scraped": "2026-01-07T...",
     "radarr": {
       "count": 196,
       "formats": [
         {
           "name": "TrueHD ATMOS",
           "trash_id": "496f355514737f7d83bf7aa4d24f8169"
         }
       ]
     },
     "sonarr": { ... },
     "total": 392
   }
   ```

2. **custom_formats_list.txt** - Human-readable list
   ```
   496f355514737f7d83bf7aa4d24f8169 | TrueHD ATMOS
   2f22d89048b01681dde8afe203bf2e95 | DTS X
   ...
   ```

3. **custom_formats.csv** - Spreadsheet format
   ```
   Service,Name,Trash_ID
   Radarr,"TrueHD ATMOS",496f355514737f7d83bf7aa4d24f8169
   ...
   ```

### Expected Results

- **Radarr**: 196 custom formats
- **Sonarr**: 196 custom formats
- **Total**: 392 unique custom formats with verified Trash IDs

## Configuration Details

### Quality Profiles

All configs use official TRaSH Guides templates:
- Quality definitions
- Quality profiles (tiered scoring: 1500+ points per tier)
- Base custom formats from guides

### Custom Format Scoring Explained

#### Why Audio Scoring Matters

With quality tiers at 1500+ points each, the ±50 audio score only affects releases **within the same quality tier**. This means:

**Example Scenario:**
```
Release A: 4K Remux + TrueHD ATMOS = Quality(1500) + Audio(-50) = 1450
Release B: 4K WEB + AAC = Quality(1490) + Audio(+10) = 1500
```

Release A wins because quality difference (10 points) > audio score difference (60 points).

**Same Quality Scenario:**
```
Release A: 4K WEB + TrueHD ATMOS = Quality(1500) + Audio(-50) = 1450
Release B: 4K WEB + AAC = Quality(1500) + Audio(+10) = 1510
```

Release B wins because audio is the tiebreaker for equal quality.

#### What This Achieves

✅ **Prefer direct-playable audio** when quality is equal
✅ **Reduce Plex transcoding** for mobile clients, smart TVs
✅ **Maintain quality priority** - audio never overrides quality tiers
✅ **Optimize for diverse clients** - phones, tablets, TVs, browsers

### Current Settings

**Enabled:**
- DV (WEBDL) blocking - Comment if fully DV compatible
- SDR blocking - Block all SDR releases in 4K profiles
- x265 (no HDR/DV) penalized - Block x265 without HDR/DV
- x265 (HD) allowed - Score 0 (neutral)

**Disabled (commented out):**
- Advanced audio formats (TrueHD, DTS-HD MA, FLAC, etc.) - Uncomment if you want these
- Movie version preferences (Remaster, Criterion Collection, IMAX, etc.)
- Bad release groups (Scene, Retags, Obfuscated, etc.)

**Anime:**
- Dual Audio: +2000 (strongly preferred)
- Uncensored: 0 (optional)
- 10-bit: 0 (optional)
- Dubs Only: 0 (optional)

## Installation

1. **Clone this repository**
   ```bash
   git clone https://github.com/yourusername/recyclarr-configs.git
   cd recyclarr-configs
   ```

2. **Set up Recyclarr**
   - Install Recyclarr following [official docs](https://github.com/recyclarr/recyclarr)
   - Copy `radarr.yml` and `sonarr.yml` to your Recyclarr config directory
   - Update `!secret` values with your API keys and URLs

3. **Run initial sync**
   ```bash
   recyclarr sync
   ```

4. **Verify in Radarr/Sonarr**
   - Check that custom formats were created
   - Verify quality profiles have correct scores
   - Test with a few releases

## Customization

### Adjust Audio Scores

If you have different Plex client capabilities, edit the scores in `radarr.yml` and `sonarr.yml`:

**All clients support lossless:**
```yaml
score: 0  # Remove penalty
```

**Most clients don't support lossless:**
```yaml
score: -100  # Increase penalty
```

**Prefer AAC/DD strongly:**
```yaml
score: 25  # Increase bonus
```

### Enable Movie Versions

Uncomment desired movie version custom formats:
```yaml
- trash_ids:
    - 570bc9ebecd92723d2d21500f4be314c # Remaster
    - e0c07d59beb37348e975a930d5e50319 # Criterion Collection
    - eecf3a857724171f968a66cb5719e152 # IMAX
```

### Adjust Anime Scoring

Modify anime dual audio priority:
```yaml
# Strong preference (default)
score: 2000

# Moderate preference
score: 500

# No preference
score: 0
```

## Troubleshooting

### "Custom Format does not exist" Warning

This means a Trash ID in your config isn't in TRaSH Guides. Run the scraper to verify IDs:

```bash
node scrape_with_playwright.js
# Check custom_formats_list.txt for valid IDs
```

### Releases Not Upgrading

Check scoring in Radarr/Sonarr:
1. Go to Settings > Quality Profiles
2. Edit the profile
3. Look at "Calculated Score" for releases
4. Verify custom formats are applying correctly

### Audio Not Being Scored

Verify:
1. Custom formats exist in Radarr/Sonarr (Settings > Custom Formats)
2. Format names match exactly (check for typos)
3. Trash IDs are correct (compare with scraped list)

## My Setup

**Hardware:**
- Server: Docker container with Recyclarr
- Plex Clients: Mobile devices, smart TVs, web browsers
- Audio: Most clients do NOT support TrueHD/DTS-X

**Goals:**
- Maximize direct play (no transcoding)
- Prioritize quality tiers first
- Use audio as tiebreaker within same quality
- Support anime with dual audio preference

**Results:**
- ✅ Reduced server transcoding load
- ✅ Better mobile device compatibility
- ✅ Maintained quality preferences
- ✅ Anime collection with dual audio

## Contributing

Feel free to submit issues and PRs for:
- Bug fixes
- Additional scoring strategies
- Documentation improvements
- Template updates

## License

MIT License - Feel free to use and modify for your needs.

## Credits

- [TRaSH Guides](https://trash-guides.info/) - Custom format definitions and quality profiles
- [Recyclarr](https://github.com/recyclarr/recyclarr) - Configuration sync tool
- [Radarr](https://radarr.video/) - Movie collection manager
- [Sonarr](https://sonarr.tv/) - TV series collection manager
