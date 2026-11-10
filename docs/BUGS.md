# UI audit — Sprint 3

**Method.** A headless-Chrome script opened 21 pages as a guest, a demo passenger and a demo driver at **375 / 768 / 1440 px** (63 checks) and reported horizontal overflow, images without `alt`, links and buttons without an accessible name, and inputs without a label. Pages in Russian and Turkmen were then read for untranslated text and console errors. Flows were also tested by hand in the browser.

Pages: home, search results, trip, register/login, forgot password, about drivers, passengers, terms, feedback, public profile, profile, edit profile, My trips, notifications, car, driver's license, add trip, create trip, premium, settings, gift card.

**Result on the final code:** 0 pages with horizontal overflow, 0 images without `alt`, 0 unnamed controls, 0 unlabelled inputs. The script cannot judge spacing, contrast or wording — those are listed by hand below.

## Fixed

### Layout and navigation
| # | Problem | Fix |
|---|---|---|
| 1 | Mobile nav sent every logged-out visitor to `/register` (or `/` on desktop) from any page | browsing is public again |
| 2 | My trips showed N² cards for N trips | each trip rendered once |
| 3 | Search bar icons had different sizes (old task 227) | one size |
| 4 | Fixed search bar lost its background while scrolling (old task 232) | full-width background |
| 5 | Logo stayed a grey skeleton for guests, and was fetched twice | bundled logo shown at once, one public request |
| 6 | Trip links were `/trip/source?id=…` | `/trip/{id}`; old links still work; a link without `?isDriver` opens the public view instead of an empty page |
| 7 | Edit profile and car form requested `/api/v1/...` from the Next server (404) | requests go to the API |
| 8 | Tailwind colours were configured under a misspelled key and ignored | design tokens ([DESIGN.md](DESIGN.md)) |

### Language
| # | Problem | Fix |
|---|---|---|
| 9 | ~155 hard-coded strings (mixed English, Russian, Turkmen) in 60 components | moved to `messages/{en,tk,ru}.json` |
| 10 | 14 keys missing in tk, 26 in ru; `WeekDays.Wensday` typo showed a raw key | filled; CI runs `npm run i18n:check` |
| 11 | City names stayed English on `/ru` and `/tk` (trip page, My trips, search history) | API requests carry the page language |
| 12 | Dates were always English (old task 223); Turkmen cannot be formatted by the browser at all | `useDateLabel` builds dates from the message files |
| 13 | Popular routes showed a fake "Medium price … 1200$" | real number of trips |
| 14 | Declining a request showed "Request is accepted" | correct message |
| 15 | Car form button said "Delete account"; book button said "Add"; gift card page had lorem ipsum | correct labels and copy |
| 16 | Empty state on My trips said "cancelled" on every tab, in Russian | text per tab, translated |
| 17 | Turkmen short month names and "Döretmek" had lost their letters (ý, ö) | restored |
| 18 | Trip page price said `$`/nothing while cards said TMT; footer year was fixed | TMT everywhere; current year |

### Accessibility
| # | Problem | Fix |
|---|---|---|
| 19 | Icon-only buttons and back links had no name for screen readers | translated `aria-label` (automatic for `Button` icons) |
| 20 | 18 inputs had only a placeholder | `aria-label` or visible label |
| 21 | Logout popup was a plain `div` | `Modal`: `role="dialog"`, Escape, backdrop, focus return |
| 22 | Decorative picker icons were focusable buttons | no longer in the tab order |
| 23 | 110 SVG attributes in kebab-case (React console warnings) | camelCase |

### Behaviour found on the way
| # | Problem | Fix |
|---|---|---|
| 24 | 64 `set-state-in-effect` violations (extra renders, hydration flicker) | removed; lint rule on (#12) |
| 25 | Request lists refetched in a loop; book-requests called with an empty trip id | fixed |
| 26 | City pickers reported "loaded" before data arrived; search pop-ups said "not found" from stale data | fixed |
| 27 | Premium card left a rejected promise when the user has no subscription | handled |

## Open

| Problem | Where it is tracked |
|---|---|
| White text on brand orange is about 2:1 contrast (AA needs 4.5:1) | #46, Sprint 7 |
| Generic English `alt` texts (`user`, `car`, `logo`); root `not-found` page is English only; passenger counter uses clickable `div`s | #46, Sprint 7 |
| Notification socket connects for guests → console errors; `GET notifications` 404 | #45, Sprint 4 |
| `GET user/subscription` 404 (console only; the card falls back to "Get Premium") | Sprint 6 (subscriptions) |
| Chat and cancel-trip pages are empty shells | Sprint 5 (chat), Sprint 4 |
| Turkmen uses both "gezelenç" and "sapar" for *trip* | needs a native-speaker decision |
| Tailwind 3 and Swiper 11 are one major version behind | #44, Sprint 7 |
