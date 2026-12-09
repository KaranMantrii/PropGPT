# PropGPT — Site Map & Route Architecture

## Visual Site Map

```mermaid
flowchart TD
    Root["/ (AI Valuation Chat)"]
    Chat["/chat (AI Valuation Chat)"]
    Calc["/calculator (Property Price Calculator)"]
    HtmlMap["/sitemap.html (HTML Directory)"]
    XmlMap["/sitemap.xml (Search Engine Sitemap)"]
    Robots["/robots.txt (Crawler Directives)"]

    Root --> Sidebar["Collapsible Left Sidebar"]
    Root --> EmptyState["Quick-Start Prompt Grid"]
    Root --> Voice["Web Speech Input (en-IN)"]
    Root --> Appraisal["Prediction Card + 3 km OSM Amenities Map"]

    Calc --> FlatTab["Flat Purchase (XGBoost)"]
    Calc --> HouseTab["Independent House (Ranger RF)"]
    Calc --> RentTab["Monthly Rental (Ranger RF)"]

    Sidebar --> Prefs["Preferences Modal"]
    Sidebar --> HtmlMap
    HtmlMap --> XmlMap
```

## Frontend Routes

| Route | View / File | Description |
| :--- | :--- | :--- |
| `/` | `App.jsx` (`activeView = "chat"`) | Primary AI conversational valuation workspace |
| `/chat` | `App.jsx` (`activeView = "chat"`) | Direct route to the AI chat workspace |
| `/calculator` | `App.jsx` (`activeView = "predictor"`) | Structured 3-tab property price calculator |
| `/sitemap.html` | `frontend/public/sitemap.html` | Human-readable sitemap & Hyderabad locality directory |
| `/sitemap.xml` | `frontend/public/sitemap.xml` | Sitemaps 0.9 XML index for search engines |
| `/robots.txt` | `frontend/public/robots.txt` | Robots directives pointing to `/sitemap.xml` |

## Backend REST Endpoints (`Backend/Plumber.R`)

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/health` | Health status (`{ status: "ok", service: "PropGPT" }`) |
| `POST` | `/chat` | Conversational extraction, prediction, market comps & OSM map |
| `POST` | `/predict/flat` | Direct flat purchase price prediction |
| `POST` | `/predict/house` | Direct independent house / villa prediction |
| `POST` | `/predict/rent` | Direct residential monthly rental prediction |
| `GET` | `/__docs__/` | Plumber OpenAPI / Swagger documentation |

## Regenerating Sitemap Files

Run inside `frontend/` (also runs automatically before every `npm run build`):

```powershell
# Default SITE_URL is https://propgpt.in
npm run sitemap

# With a custom production domain:
$env:SITE_URL="https://your-domain.com"; npm run sitemap
```

