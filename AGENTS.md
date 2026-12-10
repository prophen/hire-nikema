# Company page UI review

When creating or changing a company-specific page, include its branded states in Storybook/Chromatic so Nikema can approve the actual company UI.

- Apply the same theme context as the live page, including `body[data-theme]` when required by the CSS. A company name or component prop alone does not activate the theme. Clean up theme changes between stories.
- Add explicit company stories for the customized hero, game, and fit check, including the company's job description when supplied.
- For pages with an AI guide, include deterministic chat and voice states, remaining sample questions, and representative conversation content. Mock provider requests; visual review must not place real calls or depend on live AI services.
- Include mobile and desktop review coverage for the branded components.
- Verify that the branded stories are included in the visual review build. Passing generic component tests does not establish that the company theme has been reviewed.

This is a standing user preference for future company pages, recorded after the Twilio theme was missing from UI approval previews.
