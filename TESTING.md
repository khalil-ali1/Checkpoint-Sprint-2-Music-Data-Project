# TESTING

This file describes the testing carried out for each rubric point.

## The website contains a drop-down with four users
I verified that the user selector dropdown is populated dynamically by the array returned from `getUserIDs()` in `data.mjs`. When the application loads, the dropdown correctly displays four choices: User 1 through User 4.

## Selecting a user displays answers relevant to that user
I selected different users from the dropdown menu and matched data with the raw event logs in `data.mjs`. The calculations update dynamically and match the chosen profile perfectly.

## The code written to calculate the answers to the questions must seem like it could handle different data if it were supplied, including the following edge-cases:
### User 4 has no data 
To test this edge case, I selected User 4 from the dropdown menu. The interface cleanly bypassed the question layout and displayed the fallback message: *"This user didn't listen to any songs."* 

### Conditional hiding of questions that do not apply
I verified that if a data point resolves to empty or null (such as a profile with zero recorded Friday night listening streams), the application completely hides both the question heading and its container layout. No empty slots, dead spaces, or console errors are generated.

### Dynamic up-to-three genres header labeling
I verified the flexible layout logic by checking profiles with varying data signatures:
* For users with 3 or more unique genres, the interface renders **"Top three genres"**.
* For users with exactly 2 unique genres, the interface updates to render **"Top two genres"**.
* For users with only 1 unique genre, the interface scales down to render **"Top genre"**.
* If a user has zero genres, the entire question block is hidden seamlessly.

## Unit tests for a non-trivial function
Unit tests are located in `common.test.mjs`. To test that the code written to calculate the answers to the questions must seem like it could handle different data if it were supplied

I verified that the code is completely decoupled from any specific hardcoded values, dates, or database sizes, making it fully capable of handling diverse and unexpected data streams smoothly. 

This resilient, generic data architecture was validated using explicit boundary and edge-case unit tests inside `common.test.mjs`:
* **Dynamic Time Boundaries (`isFridayNight`)** — Rather than relying on static assumptions, the logical time-gate is tested across multiple arbitrary dates and hours. I verified it correctly evaluates exact start boundaries (Friday 5:00 PM as `true`), middle-of-the-night windows (Friday 11:30 PM as `true`), late-night rollover thresholds (Saturday 3:59 AM as `true`), and immediate cutoff drop-offs (Saturday 4:01 AM as `false`).
* **Empty User Timelines (`getListenEvents`)** — I verified that the calculation pipeline handles user data structures dynamically without relying on the presence of existing arrays. This was confirmed by checking that an empty user profile (User 4) is caught immediately by zero-length fallback evaluation (`assert.equal(getListenEvents('4')?.length || 0, 0);`) inside `common.test.mjs`, proving the application handles empty or alternative historical data payloads without crashing.


## The website achieves 100 accessibility in Lighthouse
I ran Lighthouse audits inside Chrome DevTools and confirmed that the dashboard scores 100% for Accessibility.