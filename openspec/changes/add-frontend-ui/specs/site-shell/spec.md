# Spec Delta

## Purpose

Defines the frame shared by every Casa Icaco page: header, main content, footer credit, skip link and not-found page. The frame keeps content readable and controls reachable on any screen size and orientation, including notched phones.

## ADDED Requirements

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

The site SHALL NOT use a hamburger menu or a hidden navigation drawer. The header logo is the only navigation link to the home page.

#### Scenario: No hidden menu

- **WHEN** the header of any page is inspected at 320 CSS pixels wide
- **THEN** it contains no menu toggle button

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
