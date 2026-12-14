# AI disclosure

## AI tools used to build this project

| Tool    | What it did                                                                                                                                                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lovable | Wrote the application code, database setup, automated tests and these documents from the owner's instructions. Ran the tests, browser checks and security scans and reported the results. Generated the 8 demonstration property photos. |
| ChatGPT | Helped the owner with planning, technical guidance, prompt writing and documentation drafts.                                                                                                                                             |

No other AI tool was used.

## Human work

Jeremiah John Ivu (JIVU & CO), the sole team member:

- Defined the problem, the product and its features.
- Set the rules the product must follow: fictional data only and labelled as such; AI never calculates money or invents listings; Fraud Shield never accuses a person; unknown neighbourhood facts are shown as unverified.
- Decided the AI usage limits and approved each phase of work in writing before it started.
- Reviewed the audit and test reports and decided what to fix.
- Owns the product and is responsible for the submission, the video and all claims made about it.

The application code in this repository was written by an AI tool under that direction. It is not presented as hand-written.

## AI inside the product

| Use                                          | Model                                               | Safeguards                                                                                                                                                                   |
| -------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reading a renter's request into a fixed form | `openai/gpt-6.1-sol` through the Lovable AI Gateway | Renter text is passed as marked data; answers are limited to fixed choices; a keyword reader takes over if the AI fails, takes longer than 10 seconds or a limit is reached. |
| Writing a short explanation of the ranking   | Same                                                | Sees only calculated results, never the renter's text; dropped if it mentions a listing code, amount, amenity or area not in those results.                                  |

AI does not rank listings, calculate costs, assess risk or add listings. Those are fixed rules in `src/lib`.

Limits: 100 AI requests per network per day, 30 per network per minute and 500 across the app per day, enforced in the database and adjustable in `app_settings`. An identical request within 30 minutes reuses the stored AI answer.

All property photos are AI-generated and do not show real properties.
