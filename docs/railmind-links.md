# Links from RailMind Agent OS

RailMind Agent OS (the platform shell) can open a VERTEX submission and point at one finding. This page describes what VERTEX does with such a link. The cross-domain rules are in the RailMind Platform Contract v0.2, section 8, item 4.

## The link

```
https://<vertex host>/submissions/<submission id>?focus=<finding id>&rm_entity=<platform id>&rm_ref=<platform ref>&rm_lang=ar
```

| Parameter | Meaning |
|---|---|
| `focus` | The VERTEX finding id to highlight. VERTEX's own id, not the platform id. |
| `rm_entity` | The platform entity id (for example `fnd_...`). Shown to the reviewer, never used to look anything up. |
| `rm_ref` | The platform reference, when the link carries one. |
| `rm_lang` | `ar` or `en`. Sets the interface language. |

Every id is checked against `^[A-Za-z0-9._:-]{1,128}$`. A value that fails the check is ignored, as if it were absent.

## What VERTEX does

1. Opens the submission page as normal. The link never changes data and never skips a permission check: row level security decides what the person can see.
2. If `focus` names a finding in this submission, the finding card is marked "Linked from RailMind", gets a visible outline, scrolls into view and receives keyboard focus.
3. A note above the tabs says the page was opened from RailMind and gives the platform id. If no finding matches, the note says so and gives the likely reasons: the submission was analysed again, or the person cannot see the finding.
4. `rm_lang` sets the language before the first render, so text and page direction agree. A later manual switch is kept.
5. If the person must sign in first, the full link, including the query string, survives sign-in.

## Back to RailMind

Set `VITE_RAILMIND_URL` to the RailMind host. The sidebar then shows "Back to RailMind". The value must be https, or http on localhost, and must not carry credentials; any other value hides the link. With no value there is no link.

## Not done here

- VERTEX does not publish events to RailMind. The platform reads findings through its adapter.
- The link is not signed. It carries no authority; it only says where to look.

## Code

- `src/utils/railmindLink.ts`: parsing, return URL check, post sign-in return path.
- `src/hooks/useRailMindLink.ts`: the hook and the language effect.
- `src/main.tsx`: applies `rm_lang` before the first render.
- `src/pages/SubmissionDetail.tsx` and `src/components/submissions/FindingCard.tsx`: the note and the highlight.
- `tests/unit/railmind-link.test.tsx`, `tests/unit/login-form.test.tsx`: tests.
