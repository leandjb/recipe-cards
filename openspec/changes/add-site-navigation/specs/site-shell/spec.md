# Spec Delta

## MODIFIED Requirements

### Requirement: Single-level navigation

The site SHALL NOT use a hamburger menu or a hidden navigation drawer. The site bar MUST contain a navigation landmark named `Principal` with exactly two visible links: the brand lockup, linking to the home page, and `Recetas`, linking to the catalog section of the home page.

#### Scenario: No hidden menu

- **WHEN** the header of any page is inspected at 320 CSS pixels wide
- **THEN** it contains no menu toggle button

#### Scenario: Navigation links

- **WHEN** the navigation landmark `Principal` of a recipe page is inspected
- **THEN** it contains the link `Casa Icaco, inicio` to `/recipe-cards/` and the link `Recetas` to `/recipe-cards/#recetas`
- **AND** both links are visible at 320 × 568 CSS pixels without horizontal scrolling

## ADDED Requirements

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
