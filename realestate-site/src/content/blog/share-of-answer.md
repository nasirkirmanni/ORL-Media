---
title: "Share of Answer: the visibility metric that replaced rankings"
seoTitle: "Share of Answer: The Metric Replacing Rankings"
description: "Average position measures the wrong thing now. How to instrument, benchmark and grow the share of AI answers that name your development."
date: 2026-07-14
category: "AI Search"
readTime: "11 min read"
featured: true
---

Every era of demand has one metric that decides winners. Search had rankings. Portals had listing impressions and lead volume. AI-mediated buying has **Share of Answer** — the percentage of high-intent category questions where an AI assistant names or cites you.

It is not a vanity number. It is the closest thing available to a market-share figure for the top of your funnel, and unlike most marketing metrics it is directly observable: you can go and read the answers yourself, today, without anyone's permission or analytics access.

This piece covers what the metric is, why rankings stopped working as a proxy for it, how to instrument it properly, the mistakes that make it useless, and what to do with the number once you have it.

## Why rankings stopped working as a proxy

A ranking is a position in a list a buyer scans. An answer is a synthesis a buyer trusts. That difference sounds academic until you look at what it does to the arithmetic.

**Answers are winner-take-most.** A search results page has ten organic positions, and a determined buyer scrolls. A typical AI response names two or three options. There is no position four. There is no "below the fold" to be recovered by a better title tag. You are either inside the recommendation or you are outside the conversation entirely, and the gap between third and fourth is not incremental — it is total.

**Answers vary by phrasing and by engine.** "Best off-plan in Dubai Marina under AED 2M" and "is now a good time to buy in Marina" are the same buyer, ten minutes apart, and they surface different names. Engines weight sources differently: one leans on portal data, another on editorial coverage, a third on whatever it can verify against a registry. A single keyword position tells you nothing about coverage across that space. You need a distribution, not a point.

**Answers cite, and the citations are rarely you.** The model's confidence in a specific claim — a price band, a handover quarter, a yield figure — comes from third-party sources, because repeating an interested party's claim carries risk. You can rank first for your own project name and still be structurally invisible at the category level, where the buying decision actually happens.

**Answers have no impressions.** There is no rank tracker for this. There is no console that reports how often you appeared. If you want the number you have to go and generate it, which is precisely why so few brands have one and why the ones that do have a real advantage.

## What Share of Answer actually measures

Formally: across a fixed set of buying questions, run at a fixed cadence, across a fixed set of engines, the weighted percentage of responses in which you are named or cited.

Three words in that sentence are doing all the work.

**Fixed.** The question set, the cadence and the engine list have to be stable, or you are measuring your own methodology drift rather than the market. A number produced from a different question set each quarter is not a trend, it is noise with a chart around it.

**Weighted.** Being the lead recommendation is not the same as being the third name in a trailing list, and a metric that scores them identically will tell you that you are winning while your pipeline says otherwise.

**Named or cited.** These are different states and both matter. Named means the model said your name. Cited means the model linked you as a source. Being cited without being named is a common and instructive position: the engine trusts your data enough to reference it while recommending somebody else.

## How to instrument it

The method is straightforward. The discipline is doing it every month, the same way, whether or not the number is flattering.

### 1. Build the question set from real language

Forty to a hundred questions, pulled from your enquiry inbox, sales call notes and broker threads — not from a keyword tool. Keyword tools record what people typed into a search box, and the whole premise of this shift is that buyers have stopped typing into search boxes. They talk. The phrasing is longer, more specific, and far more often about risk than about product.

Spread them across five shapes:

- **Comparison** — "X or Y for a two-bedroom under AED 2M"
- **Best-for** — "best off-plan in [area] for rental yield"
- **Risk** — "what happens if handover is delayed on an off-plan purchase"
- **Mechanics** — "how do payment plans work in [market]"
- **Timing** — "is now a good time to buy in [area]"

If you can predict every answer before running it, the set is wrong. You have written questions about yourself rather than questions about the decision.

### 2. Run them across engines, deliberately

ChatGPT, Claude, Gemini, Perplexity and Google AI Overviews at minimum. Use a clean session each time — no memory, no personalisation, no prior context. A logged-in account that has been discussing your brand for six months will hand you a flattering, useless reading.

Record the raw response text, not a summary. You will want to go back to it when a competitor appears from nowhere and you need to see what changed.

### 3. Log four things per answer

- **Named?** Did the model say your name at all.
- **Cited?** Did it link or reference you as a source.
- **Position.** Lead recommendation, secondary mention, or trailing also-ran.
- **Sources.** Which domains the answer leaned on. This is the single most actionable field and the one most audits skip.

### 4. Score it

Full credit for a lead recommendation. Partial for a secondary mention. Zero for absent. Divide by total questions, per engine and in aggregate. That is your Share of Answer.

Keep the raw log. The score is the headline; the log is the working.

## The mistakes that make the number useless

**Measuring branded questions.** "Tell me about [your development]" will name you. It proves nothing, because the buyer who asks it has already shortlisted you. Category questions are the only ones that measure acquisition.

**Running once.** A single reading is a snapshot of a system that changes weekly. The value is entirely in the delta, and the delta requires a second reading taken the same way.

**Letting the set drift.** Adding questions you now win and quietly dropping ones you lose produces a number that always improves and never means anything. Freeze the set. Version it if you must change it, and report both.

**Averaging across engines too early.** Aggregate hides the interesting part. A brand at 40% overall might be at 70% on one engine and 5% on another, and that spread tells you exactly which source ecosystem you are missing from.

**Confusing sentiment with presence.** Being named unfavourably is still being named, and it is a different problem with a different fix. Log them separately.

## Reading the result

The first reading is usually uncomfortable, and rarely for the reason people expect. The score itself is abstract. What lands is the answer text: watching an assistant confidently recommend three competitors, in your market, using specifics — completion records, payment terms, yield figures — that you also have but have never published in a form anything could read.

That is the actual finding. The score is just the way you track it.

Look for four patterns in the log:

**Where you are absent entirely.** These are usually questions about risk and timing — the ones nobody optimises for because they do not look like keywords.

**Where you are cited but not named.** The engine trusts your data and recommends somebody else. Almost always an entity problem: it cannot confidently connect the data to a recommendable thing.

**Which competitors recur.** Not the biggest names in your market — the ones that keep appearing regardless of phrasing. Look at what is published about them that is not published about you.

**Which sources recur.** Those domains are the map. The fastest route into an answer is nearly always through a source that is already being quoted in it.

## Running it without buying anything

You do not need a platform to start. The first three cycles can be run by one person with a spreadsheet, and doing it manually is genuinely worth it — you learn more from reading forty answers than from any dashboard summarising them.

**The spreadsheet.** One row per question-engine-date combination. Columns: question, question shape, engine, date, named (yes/no), position (lead/secondary/absent), cited (yes/no), competitors named, sources cited, and a free-text column for the raw response. The free-text column is the one you will thank yourself for.

**The protocol.** Clean session, no memory, no prior turns, no personalisation. Same account state every cycle. If an engine offers a temporary or incognito mode, use it. Paste the question exactly as written — no rephrasing, no adding context, no "as a real estate investor, ...". You are measuring what a cold buyer gets.

**The time cost.** Sixty questions across five engines is three hundred readings. At roughly forty seconds each including logging, that is about three and a half hours. Once a month. That is the entire operational overhead of having a defensible number, and it is less time than most teams spend assembling a monthly report that says less.

**When to automate.** After three cycles, once the protocol has stopped changing. Automate too early and you encode a method you have not finished designing. The signal that you are ready is boredom: when the process feels mechanical and you are no longer learning from individual answers, hand it to a script.

## What actually moves the number

From watching baselines move, four things do most of the work, roughly in order of speed.

**Readable specifics move it fastest.** Getting prices, payment terms, handover quarters and availability into structured, crawlable form tends to show up within a cycle or two, and it moves the mechanics and comparison questions first. This is the cheapest work with the shortest lag.

**Entity clarity unblocks disproportionately.** Consistent naming, explicit developer-project-location relationships, structured identifiers. Invisible to buyers, cheap to implement, and it frequently converts a cluster of "cited but not named" results into named ones in a single step, because the model finally has something unambiguous to attach the facts to.

**Corroboration moves it most durably and most slowly.** Third-party sources stating your figures. Measured in months rather than weeks, and it is the change competitors cannot quickly undo.

**Question-shaped publishing moves the long tail.** Specific, sourceable answers to the risk and timing questions nobody else has written against. Individually small, collectively large, and it compounds because there is so little competition for those questions.

What does not move it, in our experience: brand campaigns, redesigns, more generic content, and press releases with no checkable facts in them.

## A worked example of the arithmetic

Suppose a sixty-question set, five engines, three hundred readings. You are the lead recommendation in eighteen, a secondary mention in thirty-six, absent in the rest.

Weighting a lead recommendation at 1.0 and a secondary mention at 0.4: (18 × 1.0) + (36 × 0.4) = 32.4, over 300 readings, giving a Share of Answer of 10.8%.

Now split by engine and the picture changes. Suppose twelve of the eighteen leads come from a single engine. That engine reads at roughly 30%; the other four average around 5%. The aggregate figure of 10.8% describes a situation that does not exist anywhere — no engine actually behaves like the average.

This is why the aggregate is a headline and the per-engine split is the working. The strong engine is telling you which source ecosystem already trusts you. The weak four are telling you which ones do not, and looking at what they cite instead is the shortest route to a plan.

## What a good number looks like

There is no universal benchmark, and anyone who quotes you one without seeing your question set is guessing. Share of Answer is only comparable against itself and against the specific competitors who appear in your specific answers.

What is worth watching:

- **Your own delta**, quarter over quarter, on a frozen set.
- **The gap to the recurring name** — whoever appears most often where you do not.
- **Engine spread**, because a wide spread is a source-ecosystem problem with a clear fix.
- **Citation rate independent of naming**, which tends to move first and is an early signal that structural work is landing.

Expect the metric to move slowly and then in steps. Structural work — entities, machine-readable data, third-party corroboration — has a lag measured in weeks, and then several questions flip at once as the model's confidence crosses a threshold.

## Why this belongs in the board pack, not the marketing report

Share of Answer answers a question the board already asks: *when a buyer in our market goes looking, how often do we make the list?* It is a demand-side metric with a method attached, it is reproducible by anyone who doubts it, and it does not depend on a platform's analytics or a vendor's black box.

That last property matters more than it sounds. Most AI visibility scores on the market cannot be reproduced — no published question set, no dates, no engines named. Under one question, *how do you know that?*, they collapse. A number you generated yourself, from questions your buyers actually asked, on a date you can name, survives.

Measure it monthly. Freeze the set. Keep the log. And read the answers themselves at least once a quarter, because the score will tell you that you are losing while only the text will tell you why.
