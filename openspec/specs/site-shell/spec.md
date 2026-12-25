# site-shell Specification

## Purpose
Defines the frame shared by every Casa Icaco page: header, main content, footer credit, skip link and not-found page. The frame keeps content readable and controls reachable on any screen size and orientation, including notched phones.

## Requirements

### Requirement: Skip link

Every page SHALL start with a skip link labeled `Saltar al contenido` that becomes visible on keyboard focus and moves focus to the main content.

#### Scenario: Keyboard user skips the header

- **WHEN** a keyboard user presses Tab once on any page and then Enter
- **THEN** focus moves to the main content element

### Requirement: Footer credit

Every page SHALL show a footer with the credit `Fuente: MedlinePlus, Biblioteca Nacional de Medicina` linking to `https://medlineplus.gov/spanish/recetas/`.

#### Scenario: Footer on a recipe page

- **WHEN** any recipe page is rendered
- **THEN** the footer contains the credit and the link

### Requirement: Single-level navigation

The site SHALL NOT use a hamburger menu or a hidden navigation drawer. The site bar MUST contain a navigation landmark named `Principal` with exactly two visible links: the brand lockup, linking to the home page, and `Recetas`, linking to the catalog section of the home page.

#### Scenario: No hidden menu

- **WHEN** the header of any page is inspected at 320 CSS pixels wide
- **THEN** it contains no menu toggle button

#### Scenario: Navigation links

- **WHEN** the navigation landmark `Principal` of a recipe page is inspected
- **THEN** it contains the link `Casa Icaco, inicio` to `/recipe-cards/` and the link `Recetas` to `/recipe-cards/#recetas`
- **AND** both links are visible at 320 × 568 CSS pixels without horizontal scrolling

### Requirement: Responsive in every orientation

Every page SHALL render without horizontal scrolling and with all interactive elements inside the viewport at 320 × 568, 390 × 844, 844 × 390, 768 × 1024, 1024 × 768 and 1440 × 900 CSS pixels.

#### Scenario: Phone in landscape

- **WHEN** the home page renders at 844 × 390 CSS pixels
- **THEN** the document scroll width does not exceed 844 pixels

### Requirement: Safe areas on notched screens

Page content and controls SHALL stay inside the device safe areas. The viewport declares `viewport-fit=cover`, and the frame pads its edges by at least the safe-area insets.

#### Scenario: Notch on the left in landscape

- **WHEN** a 44 CSS pixel left safe-area inset is emulated at 844 × 390
- **THEN** no interactive element overlaps the leftmost 44 CSS pixels

### Requirement: Zoom stays enabled

The viewport configuration SHALL NOT disable or limit user zoom.

#### Scenario: Viewport meta

- **WHEN** the viewport meta tag of any page is read
- **THEN** it contains neither `user-scalable=no` nor a `maximum-scale` below 5

### Requirement: Not-found page

Unknown paths SHALL show a branded page in the grandmother voice with the single primary action `Volver a las recetas`, linking to the home page.

#### Scenario: Broken link

- **WHEN** a browser requests `/recipe-cards/no-existe/` from the served build
- **THEN** the not-found page shows its message and the `Volver a las recetas` button

### Requirement: Sticky site bar

The site bar SHALL stay at the top of the viewport while the page scrolls, except under the compact-height condition. At compact height the bar MUST scroll away with the page.

#### Scenario: Scrolled phone in portrait

- **WHEN** the home page at 390 × 844 CSS pixels is scrolled down by 1500 CSS pixels
- **THEN** the top edge of the site bar is at the top safe-area edge of the viewport

#### Scenario: Scrolled phone in landscape

- **WHEN** the home page at 844 × 390 CSS pixels is scrolled down by 1500 CSS pixels
- **THEN** the site bar is entirely above the viewport

### Requirement: Current section indicator

The `Recetas` link SHALL carry `aria-current="page"` on the home page and on no other page. The current state MUST be shown by a visible underline bar at least 3 CSS pixels thick, not by color alone.

#### Scenario: Home page

- **WHEN** the home page renders
- **THEN** the `Recetas` link has `aria-current="page"` and a bottom indicator at least 3 CSS pixels thick

#### Scenario: Recipe page

- **WHEN** a recipe page renders
- **THEN** no navigation link has `aria-current`

### Requirement: Focus not obscured by the site bar

A focused element or a fragment target SHALL NOT be hidden behind the sticky site bar.

#### Scenario: Jump to the catalog

- **WHEN** the home page at 390 × 844 CSS pixels loads with the fragment `#recetas`
- **THEN** the top of the `Recetas saludables` heading is at or below the bottom of the site bar

#### Scenario: Keyboard focus below the bar

- **WHEN** a keyboard user tabs to a recipe card link that the browser scrolls into view on the home page at 390 × 844
- **THEN** the focused element's top edge is at or below the bottom of the site bar

### Requirement: Skip link first

On every page that has the skip link, the skip link SHALL be the first focusable element in document order, before the site bar links.

#### Scenario: First Tab on a recipe page

- **WHEN** a keyboard user presses Tab once on a freshly loaded recipe page and then Enter
- **THEN** the first Tab focuses `Saltar al contenido`
- **AND** Enter moves focus to the main content element

### Requirement: Site bar separation

The site bar SHALL use the `page` background and SHALL be separated from the content by a 1 CSS pixel bottom rule in the `rule` color, with no shadow.

#### Scenario: Bar edge

- **WHEN** any page with a site bar renders
- **THEN** the bar has a 1px bottom border in the `rule` color and no box shadow

### Requirement: Footer band

The footer SHALL be a `surface` color band spanning the full viewport width. It MUST show the brand name `Casa Icaco` in the display typeface and the `text` color, followed by the source credit link.

#### Scenario: Footer content

- **WHEN** any page with a footer renders at 1440 × 900 CSS pixels
- **THEN** the footer background is the `surface` color and spans the full viewport width
- **AND** it shows `Casa Icaco` before the credit `Fuente: MedlinePlus, Biblioteca Nacional de Medicina`

#### Scenario: Footer stays inside safe areas

- **WHEN** a 44 CSS pixel bottom safe-area inset is emulated at 390 × 844
- **THEN** the footer link does not overlap the inset band
