---
title: "Observed, Verified, Modelled: labels that survive a board meeting"
seoTitle: "Labelling AI Visibility Data Honestly"
description: "Most AI visibility scores cannot be reproduced. A four-label discipline that makes a report defensible — and considerably shorter."
date: 2026-06-02
category: "Operations"
readTime: "10 min read"
---

The AI visibility market has a measurement problem, and it is not subtle. Scores get quoted without a question set. Engines get named without dates. Projections appear in the same typeface, the same colour and the same confident tone as readings.

In a board meeting, all of it collapses under one question: *how do you know that?*

The fix is boring, unfashionable and completely effective: label every figure, and never let a label quietly upgrade itself.

## The four labels

### Observed

A reading we took, with the prompt, the engine and the date attached. Anyone can re-run it and get a comparable result.

This is the only category that describes what is true right now. It is also the only one that can carry a headline. Observed data has three obligations: the exact prompt, the engine and access conditions, and the timestamp. Miss any one and it is not Observed — it is an anecdote.

### Verified

An observation confirmed against an independent second source. A price band we read in an answer *and* found in a registry. A completion record stated by a model *and* corroborated by trade coverage.

Slower to produce and much harder to argue with. Reserve it for the small number of facts a decision actually rests on.

### Modelled

A projection built from observations, with the method stated. "If citation rate continues at the current trajectory, named rate should follow within two cycles" is Modelled. Useful for planning, never presented as a reading.

One rule keeps this honest: **if the method cannot be written in two sentences, it is not a model, it is a guess.** Models that need a page of explanation are usually hiding an assumption that would not survive being stated plainly.

### Experimental

A method still being tested. A new engine we have not yet established a stable reading protocol for. A scoring weight we are trialling.

Reported for transparency, never used as a finding, never put in a headline, never given to a client as a basis for a decision. The label exists so that promising work can be shared without contaminating the parts people act on.

## The rule that does the real work

**A label can only move down, never up.**

That single sentence is the difference between a measurement practice and a marketing one, and it is the rule everyone finds inconvenient within about three weeks.

A Modelled figure does not become Observed because it has appeared in the last three decks and everyone has got comfortable with it. An Experimental method does not graduate because it produced a convenient number. A Verified fact drops back to Observed the moment its second source goes stale.

Label drift is not usually dishonesty. It is erosion. A projection gets quoted in a summary, the summary gets quoted in a deck, and by the fourth retelling nobody remembers there was a caveat. Making downgrades the only permitted direction stops the erosion mechanically, rather than relying on everyone remembering.

## Why this makes reports shorter

The unexpected benefit. Once every number must carry a label, padding has nowhere to sit.

Claims that cannot be sourced cannot be labelled, and unlabelled claims cannot go in. A twelve-page report becomes four pages — and all four survive scrutiny. Everything cut was, by definition, something nobody could stand behind.

The second-order effect is better: it changes what the team produces. When you know every figure needs a prompt, an engine and a date attached, you collect those things while you are working rather than reconstructing them the night before a presentation.

## What this looks like in a report

Inline, next to the number, not in a footnote:

> **Share of Answer: 34%** *(Observed — 62-question set v2, five engines, 3 June 2026)*
>
> **Projected Q4: 55%** *(Modelled — linear extrapolation from three cycles; assumes current corroboration work completes)*
>
> Gemini appears to weight portal data more heavily than the other four *(Experimental — pattern noted across two cycles, not yet tested systematically)*

Note what the third line does. It shares a genuinely useful observation without pretending it is established. That is the whole point: the labels let you be more open, not less, because openness stops being risky once the confidence level travels with the claim.

## Applying the labels to the awkward cases

The framework is easy on clean data. The value shows up on the messy cases, which are most of them.

**The same prompt returned different answers on two consecutive days.** Both are Observed — that is genuinely what the system returned. What you cannot do is pick the better one. Log both, report the variance, and if a question proves unstable across cycles, flag it. High-variance questions are themselves a finding: they mark territory where the model has no confident source, which is exactly where a well-published fact can win quickly.

**An engine changed mid-cycle.** Everything before the change and everything after are not comparable, and pretending otherwise produces a fake trend. Mark the cycle, note the change, and treat the series as broken at that point. A visible break in a chart with an explanation is worth more than a smooth line that is quietly wrong.

**A client insists a number is too low.** It is Observed or it is not. If the method was sound, the number stands. What you can legitimately do is add context — which questions drove it, which engines, what the spread was. What you cannot do is re-run with a friendlier question set and report the better figure. That is not measurement; it is the thing measurement exists to prevent.

**You only have a partial reading.** Forty of sixty questions run before something broke. Report forty, labelled, with the denominator stated. A partial Observed reading is more useful than a complete Modelled one.

**Someone wants a projection for a board deck.** Give them one, labelled Modelled, with the method in two sentences and the assumption named. Boards are not troubled by projections. They are troubled by projections they later discover were presented as facts.

## The cost of getting this wrong

Worth stating plainly, because the discipline has a real overhead and the case for it is usually made in the abstract.

An unlabelled number survives exactly until the first person with authority asks where it came from. At that moment one of two things happens. Either you can produce the prompt, the engine and the date — in which case the number holds and so does everything else you have said. Or you cannot, and the meeting stops being about AI visibility and starts being about whether your reporting can be trusted at all.

The second outcome does not damage one number. It damages the whole programme, including the parts that were rigorous, because the audience now has no way to tell which was which. That is the asymmetry that makes labelling worth its overhead: the cost of the discipline is a few minutes per figure, and the cost of skipping it is everything you have said about the subject.

## Objections worth answering

**"This makes us look less confident than competitors."** It makes you look more precise than competitors, which is a different thing and lands better with anyone senior. A vendor quoting an unqualified 87% is one question away from having nothing.

**"Clients want a single number."** They can have one, labelled. What they actually want is a number they can repeat internally without being embarrassed, and unlabelled numbers fail that test the first time somebody senior probes.

**"Modelled data is where the value is."** Sometimes. Modelled data is still allowed — it is just not allowed to wear Observed's clothes. Say it is a projection, state the method, and it becomes more useful, because the reader can judge whether they believe the assumption.

## Making it operational

A labelling discipline that lives in a style guide will not survive contact with a deadline. It has to live in the tooling.

**Put the fields in the collection sheet, not the report template.** If the spreadsheet a researcher fills in has mandatory columns for prompt, engine and timestamp, labelling is free at the point of writing. If those fields only exist in the report template, someone reconstructs them from memory at 11pm the night before, and reconstruction is where accuracy goes to die.

**Make the label a required field on every figure.** Not a formatting convention — a field. A number without a label should be as impossible to enter as a date without a year.

**Review labels, not just numbers.** In whatever check happens before a report goes out, read the labels first and ask one question of each: could a skeptical outsider reproduce this? Anything that fails drops a level.

**Keep the raw log for at least a year.** Answers drift, and the most common awkward question is "this contradicts what you told us in March". With the March log you can show precisely what changed and when. Without it you are arguing from memory against a written record you produced yourself.

**Name an owner.** Someone has to be allowed to say a figure cannot go in the deck. If nobody has that authority, the discipline degrades to a preference, and preferences lose to deadlines every time.

None of this is expensive. It is a handful of spreadsheet columns and one standing question in a review. The cost is entirely in the first fortnight, while people are still finding it irritating.

## Where it came from

This is not an original framework. Every field that has to make claims under scrutiny converges on some version of it: measured versus estimated, primary versus secondary, evidence grading. Marketing is unusual mainly in having got by so long without one.

Answer-layer measurement is exactly the domain that needs it. The data is genuinely noisy — engines update, answers drift, the same prompt returns different text on different days. That noise is not a reason to abandon rigour. It is the reason rigour has to be visible: the only defence against a noisy measurement environment is being explicit about what you actually saw versus what you inferred.

## The practical version

If you adopt nothing else, adopt this: **next to every number in your next report, write where it came from and when.**

Not a methodology appendix. Next to the number, where a reader encounters it at the moment they decide whether to believe it.

You will immediately find figures you cannot source. Those are the ones that were going to cause a problem later — and finding them yourself, before the board does, is the entire benefit.

You will immediately find figures you cannot source. Those are the ones that were going to cause a problem later — and finding them yourself, before the board does, is the entire benefit.

## What good looks like after two quarters

Teams that stick with this describe the same three changes.

**Meetings get shorter.** The argument moves from whether a number is trustworthy to what to do about it, because trustworthiness was settled at the point the number was written down.

**The team stops over-claiming instinctively.** Not from discipline — from convenience. It becomes easier to write "Modelled, linear extrapolation" than to defend an unlabelled projection, so people simply stop making them.

**Bad news travels faster.** This is the underrated one. When a figure drops, a labelled report makes it obvious whether the drop is real, a methodology artefact, or an engine change. Without labels every decline triggers a week of forensics, and the instinct is to delay reporting it until the cause is known — which is precisely when you most need it reported.

We would rather hand you a smaller number you can reproduce than a larger one you have to take on faith. Not because it is more comfortable, but because the smaller number is the only one you can build a decision on.

And if you are evaluating a vendor rather than building this yourself, the labels give you a single, fast test. Ask to see the question set, the engines and the dates behind their headline figure. A practice that has them will hand them over without hesitation, because producing them costs nothing once the discipline exists. A practice that does not will explain why the methodology is proprietary — which is the same answer, in a better suit.
