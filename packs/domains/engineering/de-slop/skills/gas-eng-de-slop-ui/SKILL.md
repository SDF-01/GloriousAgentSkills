---
name: gas-eng-de-slop-ui
description: Use for /gas-eng-de-slop-ui. Use on interface text and generated screens: buttons, errors, empty states, onboarding, settings, and landing pages. Replace generic AI copy and template visuals with specific, task-focused content.
---

# De-slop: UI copy and generated screens

## Copy

| Element | Slop | Plain |
|---|---|---|
| Button | "Submit", "Click here", "Get Started Today!" | verb plus object: "Save draft", "Create project" |
| Error | "Oops! Something went wrong." | what happened plus what to do: "Couldn't save. Check your connection and try again." |
| Empty state | "Nothing to see here!" | why it is empty plus the next action: "No invoices yet. Create your first invoice." |
| Hero | "Unlock the power of seamless collaboration" | what it does for whom: "Shared task lists for small teams" |
| Feature card | "Lightning fast ⚡" | the measurable property: "Search returns in under 100 ms" |
| Toast | "Success!" | what succeeded: "Project archived" |

Rules: sentence case, no exclamation marks in errors, no "please" on every line, no
em dash.

## Generated screens

Agent-built pages drift to one template: centered hero, gradient blob, three feature
cards with icons, testimonial carousel, purple-blue gradient, glassmorphism. Check:

1. Does each section exist because this product needs it?
2. Are colors and type from the project's tokens, not a default gradient?
3. Is placeholder content (lorem ipsum, "John Doe", stock testimonials, fake logos)
   gone or clearly marked?
4. Are numbers on the page real ("10,000+ users") or invented? Invented ones go.

For visual depth, open `packs/domains/design/ENGAGE.md` and run `gas-design-critique`.

## Pitfalls

- Fake social proof or metrics.
- Copy that fits one width and breaks on mobile.
- Changing source copy without updating translations.

## Checklist

- [ ] Buttons are verb plus object
- [ ] Errors say what happened and what to do
- [ ] Empty states offer the next action
- [ ] No invented numbers, logos, or testimonials
- [ ] Visuals use project tokens, not template defaults

## Sources

- Nielsen Norman Group, Error-message guidelines: https://www.nngroup.com/articles/error-message-guidelines/
- Material Design, Writing: https://m3.material.io/foundations/content-design/style-guide/ux-writing-best-practices
- GOV.UK Design System, Error message: https://design-system.service.gov.uk/components/error-message/
