# Offer Comparison

## Overview

Create an offer comparison page that helps users quickly identify the three best offers and compare all available offers in a sortable table.

## Route

- Path: `/offer-comp`
- Route location: `/_authenticated/_app/offer-comp`

## Navigation

- Add a link to the Offer Comparison page in the application sidebar.
- The link should navigate to `/offer-comp` and use the project's existing sidebar styling and localization patterns.

## Page Layout

### Section 1: Best Offers

- Display the three best offers in three cards.
- The presentation should resemble the three-card layout shown when a user wins, with the top offers highlighted as plans.
- Show the most relevant offer details needed for quick comparison, such as the offer name, provider, price, and key benefits.
- Clearly distinguish the best, second-best, and third-best offers.
- Cards must be responsive and accessible, including keyboard navigation and visible focus states where interactive.

### Section 2: All Offers

- Display all offers in a table below the best-offers cards.
- Include the offer details needed to compare offers consistently with the cards.
- Provide sorting controls for the table columns where sorting is meaningful, such as offer name, provider, price, score/rank, and benefits.
- Indicate the active sort column and direction.
- Ensure the table is responsive and remains usable on smaller screens.
- Provide appropriate empty, loading, and error states.

## Acceptance Criteria

- Users can open the page at `/offer-comp` under the authenticated app route.
- The page is reachable from the sidebar.
- The first section displays exactly three highlighted offers in cards.
- The second section displays the complete offer list in a table.
- Users can sort the offers table and see the active sort direction.
- The layout follows the existing application design system and accessibility conventions.
