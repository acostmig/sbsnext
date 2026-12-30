# Problems we handle

## Releases keep breaking, or bugs reach customers

- Check first: Look at the last few bad releases. Was there a test that should have caught each one? If there was, was it too slow to run every time, or did people ignore it because it often failed for no reason?
- We would: Trace the recent failures to their causes, then build tests fast enough to run on every change and reliable enough that a failure means a real bug.
- Proof: At Hitachi Solutions, Miguel cut production defects by 90% in a platform's most complex area. The key was fast, reliable tests, and it was done before AI coding tools.

## Debugging takes too long, or only one person knows how

- Check first: Take the last hard bug and write down each step it took to find it: which logs, which data, which questions. Steps that repeat from bug to bug are the ones to hand to AI first.
- We would: Turn those steps into a pipeline of AI skills. A skill is a saved set of instructions the AI follows the same way every time. One gathers the logs, data, and recent code changes, one reproduces the bug, one traces the cause and shows the evidence, and one drafts the fix with a test so it stays fixed. Plain scripts do the parts that must be exact, such as pulling logs. We build it in the tools the team already has and train them to run it and add to it.
- Our view: AI earns its place in debugging when it follows the same steps every time and shows its evidence. We'd rather build a team small, reusable skills it owns than hand the job to an autonomous agent nobody checks.

## Tests are flaky, slow, or ignored

- Check first: Count how many recent failures were real bugs. If most weren't, fix the noise before adding tests.
- We would: Find the shared causes of the false failures, move coverage from the UI to the API where it fits, and make a failure mean something again.
- Proof: At Hitachi Solutions, Miguel cut test maintenance by more than 60% by shifting from UI-heavy to API-focused tests.

## No test automation yet

- Check first: List the three things that would hurt most if they broke. Automate those first.
- We would: Build tests for the key user journeys, run them on every change, and train the team to add more.
- Proof: For the NBA, SBSNext built the test automation and CI/CD foundation across iOS, Android, and web in under 5 months.

## AI writes more code than the team can review

- Check first: Cap how many changes can be open at once, and send back any that are too big to read in one sitting.
- We would: Review the open backlog, automate the routine checks, and agree which risky areas always need a person.

## An AI project stalled, or nobody trusts its answers

- Check first: Collect 20 or so real questions with known right answers and see how often the AI gets them right.
- We would: Measure where it goes wrong, fix the biggest causes, and keep the measurement running so it doesn't slip.
- Our view: An AI feature needs tests like any other software. Until someone measures how often it's right, nobody can say whether it's ready.

## Worried about a launch or heavy traffic

- Check first: Write down the number of users you expect at peak. Then ask whether anyone knows how many the system can take before it slows down or fails, and which part would go first.
- We would: Load test past the expected peak until we find the real limit, not just check that the expected traffic is OK. Then identify the bottlenecks causing it, so the team knows how much room they have and what to fix first.
- Past work: No client example. If asked whether we've done this before, say "I don't have a client example to point to, but Miguel can talk you through load testing experience."

## Don't know who's using the product, or who's about to leave

- Check first: Pick five customers who left and look at their last two months: how often they logged in, what they stopped using, what they complained about. Whatever changed first is the start of a health score.
- We would: Track what customers do in the product, collect their feedback where they give it, including on AI answers, and combine it into one health score per account. Then alert the team when an account starts to slip, and train them to adjust the score as they learn.
- Past work: No client example. If asked whether we've done this before, say "I don't have a client example to point to, but Miguel can talk you through relevant experience."

## No clear view of what's happening in production

- Check first: Write down the questions you can't answer today, such as what fails most or which features people use.
- We would: Set up reports for those questions and alerts for the failures that matter.
- Past work: No client example. If asked whether we've done this before, say "I don't have a client example to point to, but Miguel can talk you through relevant experience."
