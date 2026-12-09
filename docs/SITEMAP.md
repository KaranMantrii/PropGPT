# PropGPT — XML Sitemap & Route Architecture

## Visual Route Map

```mermaid
flowchart TD
    Root["/ (AI Valuation Chat)"]
    Chat["/chat (AI Valuation Chat)"]
    Calc["/calculator (Property Price Calculator)"]
    XmlMap["/sitemap.xml (XML Sitemap)"]
    Robots["/robots.txt (Crawler Directives)"]

    Root --> Sidebar["Collapsible Left Sidebar"]
    Root --> EmptyState["Quick-Start Prompt Grid"]
    Root --> Voice["Web Speech Input (en-IN)"]
    Root --> Appraisal["Prediction Card + 3 km OSM Amenities Map"]

    Calc --> FlatTab["Flat Purchase (XGBoost)"]
    Calc --> HouseTab["Independent House (Ranger RF)"]
    Calc --> RentTab["Monthly Rental (Ranger RF)"]

    Sidebar --> Prefs["Preferences Modal"]
```

## Frontend Routes

| Route | View / File | Description |
| :--- | :--- | :--- |
| `/` | `App.jsx` (`activeView = "chat"`) | Primary AI conversational valuation workspace |
| `/chat` | `App.jsx` (`activeView = "chat"`) | Direct route to the AI chat workspace |
| `/calculator` | `App.jsx` (`activeView = "predictor"`) | Structured 3-tab property price calculator |
| `/sitemap.xml` | `frontend/public/sitemap.xml` | Sitemaps 0.9 XML index for search engines |
| `/robots.txt` | `frontend/public/robots.txt` | Robots directives pointing to `/sitemap.xml` |

## Regenerating `sitemap.xml`

Run inside `frontend/` (also runs automatically before every `npm run build`):

```powershell
# Default SITE_URL is https://propgpt.in
npm run sitemap

# With a custom production domain:
$env:SITE_URL="https://your-domain.com"; npm run sitemap
```
