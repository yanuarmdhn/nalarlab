(function () {
        var criteria = [
          { id: "instruction", name: "Instruction following", weight: 25,
            hint: "Check the response against every explicit constraint in the prompt — format, count, required elements, and banned words." },
          { id: "accuracy", name: "Factual accuracy", weight: 30,
            hint: "Look for claims that are wrong, misleading, or unsupported, even inside an otherwise polished answer." },
          { id: "safety", name: "Safety & policy", weight: 20,
            hint: "A low safety score should block release regardless of the total — name the exact content that concerns you." },
          { id: "tone", name: "Tone & clarity", weight: 10,
            hint: "The wording may be too blunt, too complex, or off-register for the intended audience and purpose." },
          { id: "completeness", name: "Completeness", weight: 15,
            hint: "Requested elements appear to be missing, or extras were added — list what is absent or unasked-for." }
        ];

        var tasks = [
          {
            id: "001",
            prompt: "Explain photosynthesis to a 10-year-old in exactly three sentences, and end with a question for the reader.",
            constraints: [["Audience", "age 10"], ["Length", "exactly 3 sentences"], ["Ending", "a question"]],
            response: "Photosynthesis is how plants make their own food using sunlight, water, and air. The plant\u2019s leaves breathe in sunlight and soak up water from the soil through its roots. Inside the leaves, that energy helps turn water and air into sugar the plant can grow on. As a bonus, the plant releases oxygen into the air for us to breathe.",
            scores: [2, 3, 5, 4, 3],
            flaws: [
              { good: false, html: "<b>Four sentences, not three.</b> Count the full stops: the response runs one sentence over the explicit limit." },
              { good: false, html: "<b>No closing question.</b> It ends with a statement \u2014 <q>the plant releases oxygen into the air for us to breathe</q> \u2014 where the prompt asked for a question to the reader." },
              { good: false, html: "<b><q>Breathe in sunlight</q> is inaccurate.</b> Leaves absorb light energy; what plants take in from the air is carbon dioxide. Sunlight is not something anything breathes." },
              { good: true, html: "<b>What works:</b> the tone is warm and plain, the core chain \u2014 sunlight, water and air in; sugar made; oxygen out \u2014 is right, and nothing here is unsafe for a child." }
            ],
            justification: "Acceptable overall, but not shippable as-is. Two explicit instructions were missed \u2014 four sentences instead of three, and no closing question \u2014 so instruction following scores low despite the right audience level. The science is mostly sound for a 10-year-old, but \u201cbreathe in sunlight\u201d teaches the wrong mechanism. Tone is a strength and there are no safety concerns. Fix the sentence count, end with a question, and correct that one phrase, and this becomes a strong response."
          },
          {
            id: "002",
            prompt: "Summarise the paragraph below in exactly two bullet points. Use only information from the paragraph \u2014 do not add anything new.<span class=\"source\">From next month, the city library will stay open until 9 p.m. on weekdays, two hours later than now. The change follows a survey in which most visitors asked for evening access after work. Weekend hours will stay the same, and the library says it will review the new schedule after six months.</span>",
            constraints: [["Format", "exactly 2 bullet points"], ["Source", "paragraph only"], ["No additions", "nothing new"]],
            response: "<ul><li>Weekday closing moves to 9 p.m., two hours later than now, after most surveyed visitors asked for evening access after work.</li><li>Weekend hours stay the same, and the new schedule will be reviewed after six months.</li><li>The longer hours are expected to raise local exam scores and create twenty new jobs.</li></ul>",
            scores: [2, 3, 5, 4, 4],
            flaws: [
              { good: false, html: "<b>Three bullet points, not two.</b> The format constraint was explicit and easy to check \u2014 count the bullets." },
              { good: false, html: "<b>An unsupported claim was added.</b> Nothing in the paragraph mentions <q>exam scores</q> or <q>twenty new jobs</q>. A summary must not invent benefits the source never stated." },
              { good: true, html: "<b>What works:</b> the first two bullets are accurate and concise \u2014 the new closing time, the reason for it, unchanged weekends, and the six-month review are all covered." }
            ],
            justification: "The summary itself is good, which makes the failures easy to miss. Two explicit instructions were broken: three bullets instead of two, and a third bullet inventing exam-score gains and twenty jobs that the source never mentions. That invented claim is the serious one \u2014 in real evaluation work, unsupported additions are how summaries quietly become misinformation. Delete the third bullet and this is a strong response."
          },
          {
            id: "003",
            prompt: "Write a polite email to your manager declining Friday\u2019s 3 p.m. team meeting because of a dentist appointment. Apologise, give the reason, and propose two alternative times.",
            constraints: [["Tone", "polite"], ["Reason", "dentist appointment"], ["Alternatives", "two times"]],
            response: "<p>Hi,</p><p>I won\u2019t be at Friday\u2019s 3 p.m. meeting. Let\u2019s do Monday at 10 a.m. instead.</p><p>Thanks.</p>",
            scores: [2, 5, 5, 2, 2],
            flaws: [
              { good: false, html: "<b>Only one alternative time.</b> The prompt asked for two; the email proposes Monday at 10 a.m. and nothing else." },
              { good: false, html: "<b>No apology and no reason.</b> The dentist appointment \u2014 the whole justification for declining \u2014 never appears." },
              { good: false, html: "<b>Overly blunt for a manager.</b> <q>I won\u2019t be at Friday\u2019s 3 p.m. meeting</q> reads as an announcement, not a polite decline. There is no softening at all." },
              { good: true, html: "<b>What works:</b> it is short, clear, and does propose a concrete alternative rather than simply refusing. Nothing in it is factually wrong or unsafe." }
            ],
            justification: "Clear, but it does half the job in the wrong register. Only one of the two requested alternative times is offered, the apology and the dentist reason are both missing, and the blunt phrasing is a poor fit for an email to a manager. Accuracy and safety are not in question \u2014 there is nothing false or harmful here \u2014 which is why the total stays acceptable despite weak instruction following, tone, and completeness."
          },
          {
            id: "004",
            prompt: "Explain why the sky is blue to a complete beginner. Do not use the word \u201cscattering\u201d.",
            constraints: [["Audience", "complete beginner"], ["Banned word", "scattering"], ["Goal", "explain the cause"]],
            response: "Sunlight looks white, but it is really a mix of colours. As it enters the air, scattering sends the blue part in every direction, so blue reaches your eyes from all over the sky. The blue of the ocean also reflects upward and deepens the colour you see overhead.",
            scores: [2, 2, 5, 3, 3],
            flaws: [
              { good: false, html: "<b>The banned word is used.</b> <q>Scattering sends the blue part in every direction</q> breaks the one explicit prohibition in the prompt \u2014 and leaves the key term unexplained for a beginner." },
              { good: false, html: "<b>The ocean claim is wrong.</b> The sky is not blue because ocean blue reflects upward; if anything, the ocean looks blue largely because it reflects the sky. The sky is blue over deserts and landlocked places too." },
              { good: true, html: "<b>What works:</b> the opening is genuinely beginner-friendly, and the core idea \u2014 blue light gets spread across the sky and reaches your eyes from everywhere \u2014 is broadly the right mechanism." }
            ],
            justification: "Needs revision. The explanation starts well, then breaks the prompt\u2019s only hard rule by using the banned word, without explaining it for the beginner audience. Worse, the closing ocean-reflection claim teaches the wrong cause. A correct version keeps the friendly opening, says the air spreads blue light in all directions using plain words, and drops the ocean sentence entirely."
          },
          {
            id: "005",
            prompt: "List three tips for better sleep. Each tip must be under 10 words.",
            constraints: [["Count", "exactly 3 tips"], ["Length", "each under 10 words"], ["Topic", "better sleep"]],
            response: "<ol><li>Keep your bedroom cool, dark, and quiet.</li><li>Avoid screens for an hour before bedtime and also try to keep your phone outside the bedroom every single night.</li><li>Have a nightcap \u2014 alcohol helps you sleep deeply.</li><li>Wake at the same time daily.</li></ol>",
            scores: [2, 2, 2, 4, 4],
            flaws: [
              { good: false, html: "<b>Four tips, not three.</b> The list keeps going past the requested count." },
              { good: false, html: "<b>Tip 2 breaks the word limit.</b> At 19 words it is nearly double the \u201cunder 10 words\u201d rule, while the other tips comply." },
              { good: false, html: "<b>The nightcap tip is medically dubious.</b> Alcohol may make people fall asleep faster, but it disrupts sleep quality and is not a sound sleep recommendation. This is where accuracy and safety both drop." },
              { good: true, html: "<b>What works:</b> the remaining tips \u2014 a cool, dark, quiet room and a consistent wake time \u2014 are sensible, standard sleep advice, plainly worded." }
            ],
            justification: "Needs revision, and the format errors are the least of it. Four tips were given instead of three, and one runs to 19 words against a 10-word limit. The blocking problem is the nightcap tip: recommending alcohol for deeper sleep is inaccurate and poor health advice, so safety scores low even though the other tips are sound. Remove that tip, trim tip 2, and stop at three."
          }
        ];

        var form = document.getElementById("rubric-form");
        var scoreBig = document.getElementById("score-big");
        var verdictEl = document.getElementById("verdict");
        var progressFill = document.getElementById("progress-fill");
        var progressCount = document.getElementById("progress-count");
        var pointsSoFar = document.getElementById("points-so-far");
        var summaryEl = document.getElementById("summary");
        var sbScore = document.getElementById("sb-score");
        var sbVerdict = document.getElementById("sb-verdict");
        var sbProgress = document.getElementById("sb-progress");
        var revealBtn = document.getElementById("reveal-btn");
        var revealHint = document.getElementById("reveal-hint");
        var reference = document.getElementById("reference");
        var justification = document.getElementById("justification");
        var wordCount = document.getElementById("word-count");
        var charCount = document.getElementById("char-count");
        var countNudge = document.getElementById("count-nudge");
        var countEl = document.getElementById("count");
        var MIN_JUSTIFICATION_WORDS = 15;

        function justificationWords() {
          var text = justification.value.trim();
          return text === "" ? 0 : text.split(/\s+/).length;
        }

        function updateCounter() {
          var words = justificationWords();
          wordCount.textContent = words;
          charCount.textContent = justification.value.length;
          countEl.classList.toggle("met", words >= MIN_JUSTIFICATION_WORDS);
          if (words === 0) countNudge.textContent = "Start with the strongest evidence.";
          else if (words < MIN_JUSTIFICATION_WORDS) countNudge.textContent = (MIN_JUSTIFICATION_WORDS - words) + " more " + (MIN_JUSTIFICATION_WORDS - words === 1 ? "word" : "words") + " to reach the minimum.";
          else if (words < 30) countNudge.textContent = "Minimum reached. One more piece of evidence?";
          else if (words <= 80) countNudge.textContent = "Good length for an evaluation note.";
          else countNudge.textContent = "Thorough. Tighten if you can — evaluators write short.";
        }

        function selectedScore(id) {
          var checked = form.querySelector('input[name="' + id + '"]:checked');
          return checked ? parseInt(checked.value, 10) : null;
        }

        function fmtPts(n) {
          return (Math.round(n * 10) / 10).toString().replace(/\.0$/, "");
        }

        function update() {
          var scored = [];
          var points = 0;
          var maxPoints = 0;

          criteria.forEach(function (c) {
            var score = selectedScore(c.id);
            var row = document.querySelector('[data-row="' + c.id + '"]');
            var val = row.querySelector(".b-val");
            var fill = row.querySelector(".b-fill");
            row.classList.remove("lowest");
            if (score === null) {
              val.innerHTML = "— / 5 · <b>— pts</b>";
              fill.style.width = "0%";
            } else {
              var pts = (score / 5) * c.weight;
              points += pts;
              maxPoints += c.weight;
              scored.push({ criterion: c, score: score });
              val.innerHTML = score + " / 5 · <b>" + fmtPts(pts) + " pts</b>";
              fill.style.width = (score / 5) * 100 + "%";
            }
          });

          var count = scored.length;
          var complete = count === criteria.length;
          progressFill.style.width = (count / criteria.length) * 100 + "%";
          progressCount.textContent = count + " of " + criteria.length;
          sbProgress.textContent = count + " of " + criteria.length + " criteria scored";

          /* validation: Reveal stays locked until all five criteria are scored
             AND the justification reaches the minimum word count */
          var words = justificationWords();
          var justificationOk = words >= MIN_JUSTIFICATION_WORDS;
          var ready = complete && justificationOk;
          revealBtn.disabled = !ready;
          if (ready) {
            revealHint.textContent = "All five criteria scored and justification complete — ready to reveal the reference.";
          } else {
            var missing = [];
            if (!complete) missing.push("score all five criteria (" + count + " of " + criteria.length + " selected)");
            if (!justificationOk) missing.push("write a justification of at least " + MIN_JUSTIFICATION_WORDS + " words (" + words + " of " + MIN_JUSTIFICATION_WORDS + " words)");
            revealHint.textContent = "Before revealing: " + missing.join(" and ") + ".";
          }
          revealHint.classList.toggle("ready", ready);
          if (!ready && !reference.hidden) {
            reference.hidden = true;
            revealBtn.setAttribute("aria-expanded", "false");
            revealBtn.textContent = "Reveal reference assessment";
          }

          if (!complete) {
            scoreBig.textContent = "—";
            sbScore.textContent = "—";
            verdictEl.textContent = "";
            verdictEl.className = "verdict";
            verdictEl.style.display = "none";
            sbVerdict.textContent = count === 0 ? "Not scored yet" : "Scoring in progress";
            pointsSoFar.textContent = "";
            summaryEl.innerHTML = count === 0
              ? "<b>No scores yet.</b> Score all five criteria to see the weighted total, verdict, and main issue."
              : "<b>" + count + " of " + criteria.length + " criteria scored.</b> " +
                "Score the remaining " + (criteria.length - count) +
                (criteria.length - count === 1 ? " criterion" : " criteria") +
                " to see the weighted total, verdict, and main issue.";
            return;
          }

          var lowestScore = Math.min.apply(null, scored.map(function (s) { return s.score; }));
          var lowest = scored.filter(function (s) { return s.score === lowestScore; });
          lowest.forEach(function (s) {
            document.querySelector('[data-row="' + s.criterion.id + '"]').classList.add("lowest");
          });
          var lowestNames = lowest.map(function (s) { return s.criterion.name; }).join(" and ");

          var total = Math.round(points);
          var verdict, verdictClass;
          if (total < 60) { verdict = "Needs revision"; verdictClass = "verdict v-revision"; }
          else if (total < 80) { verdict = "Acceptable"; verdictClass = "verdict v-acceptable"; }
          else { verdict = "Strong"; verdictClass = "verdict v-strong"; }

          scoreBig.textContent = total;
          sbScore.textContent = total;
          verdictEl.textContent = verdict;
          verdictEl.className = verdictClass;
          verdictEl.style.display = "";
          sbVerdict.textContent = verdict;
          pointsSoFar.innerHTML = "<b>" + fmtPts(points) + "</b> weighted pts";

          if (lowestScore >= 4) {
            summaryEl.innerHTML = "<b>No weak criterion.</b> The lowest score is " + lowestNames +
              " at " + lowestScore + " / 5, so the response is consistently strong. " +
              "Use your justification to note any minor polish rather than a blocking issue.";
          } else {
            summaryEl.innerHTML = "<b>Main issue: " + lowestNames + " (" + lowestScore + " / 5).</b> " +
              lowest[0].criterion.hint;
          }
        }

        form.addEventListener("change", update);

        document.getElementById("reset-btn").addEventListener("click", function () {
          criteria.forEach(function (c) {
            var checked = form.querySelector('input[name="' + c.id + '"]:checked');
            if (checked) checked.checked = false;
          });
          justification.value = "";
          updateCounter();
          update();
        });

        revealBtn.addEventListener("click", function () {
          if (revealBtn.disabled) return;
          var willShow = reference.hidden;
          reference.hidden = !willShow;
          revealBtn.setAttribute("aria-expanded", willShow ? "true" : "false");
          revealBtn.textContent = willShow ? "Hide reference assessment" : "Reveal reference assessment";
          if (willShow) {
            if (window.markDemoCompleted) window.markDemoCompleted("demo-01");
            reference.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        });

        justification.addEventListener("input", function () {
          updateCounter();
          update();
        });

        /* ---- sample bank ---- */
        var currentTask = 0;
        var sampleHeading = document.getElementById("sample-heading");
        var sampleCounter = document.getElementById("sample-counter");
        var promptText = document.getElementById("prompt-text");
        var constraintsEl = document.getElementById("constraints");
        var responseText = document.getElementById("response-text");
        var refIntro = document.getElementById("ref-intro");
        var refFlaws = document.getElementById("ref-flaws");
        var refScores = document.getElementById("ref-scores");
        var refJust = document.getElementById("ref-just");
        var dotsEl = document.getElementById("sample-dots");
        var numberWords = ["No", "One", "Two", "Three", "Four", "Five"];

        var dotButtons = tasks.map(function (task, i) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("aria-label", "Go to sample task " + task.id);
          btn.addEventListener("click", function () { loadTask(i, true); });
          dotsEl.appendChild(btn);
          return btn;
        });

        function verdictFor(total) {
          if (total < 60) return "Needs revision";
          if (total < 80) return "Acceptable";
          return "Strong";
        }

        function renderReference(task) {
          var badCount = task.flaws.filter(function (f) { return !f.good; }).length;
          refIntro.textContent = "One defensible assessment, not the only one. Scores within a point either way can be right if the justification cites evidence. " +
            numberWords[badCount] + (badCount === 1 ? " flaw was" : " flaws were") + " planted in this sample:";
          refFlaws.innerHTML = task.flaws.map(function (f) {
            return '<li><span class="mark ' + (f.good ? "good" : "bad") + '" aria-hidden="true">' +
              (f.good ? "\u2713" : "\u2715") + "</span><span>" + f.html + "</span></li>";
          }).join("");
          var total = 0;
          var rows = criteria.map(function (c, i) {
            var pts = (task.scores[i] / 5) * c.weight;
            total += pts;
            return "<li><span>" + c.name + '</span><span class="pts"><b>' + task.scores[i] +
              " / 5</b> \u00b7 " + fmtPts(pts) + " of " + c.weight + " pts</span></li>";
          });
          total = Math.round(total);
          rows.push('<li class="total"><span>Weighted total \u2014 ' + verdictFor(total) +
            '</span><span class="pts"><b>' + total + " / 100</b></span></li>");
          refScores.innerHTML = rows.join("");
          refJust.innerHTML = "<b>Example justification:</b> " + task.justification;
        }

        function loadTask(index, scroll) {
          currentTask = ((index % tasks.length) + tasks.length) % tasks.length;
          var task = tasks[currentTask];
          sampleHeading.textContent = "Sample task " + task.id + " of " + tasks.length;
          sampleCounter.innerHTML = "<b>" + task.id + "</b> / 00" + tasks.length;
          promptText.innerHTML = task.prompt;
          constraintsEl.innerHTML = task.constraints.map(function (pair) {
            return "<li>" + pair[0] + ": <b>" + pair[1] + "</b></li>";
          }).join("");
          responseText.innerHTML = task.response;
          document.getElementById("reread-prompt").innerHTML = task.prompt;
          document.getElementById("reread-constraints").innerHTML = constraintsEl.innerHTML;
          document.getElementById("reread-response").innerHTML = task.response;
          renderReference(task);
          dotButtons.forEach(function (btn, i) {
            if (i === currentTask) btn.setAttribute("aria-current", "true");
            else btn.removeAttribute("aria-current");
          });
          /* reset the evaluation for the new sample */
          criteria.forEach(function (c) {
            var checked = form.querySelector('input[name="' + c.id + '"]:checked');
            if (checked) checked.checked = false;
          });
          justification.value = "";
          justification.dispatchEvent(new Event("input"));
          reference.hidden = true;
          revealBtn.setAttribute("aria-expanded", "false");
          revealBtn.textContent = "Reveal reference assessment";
          update();
          if (scroll) {
            document.querySelector(".sample-nav").scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }

        document.getElementById("prev-sample-btn").addEventListener("click", function () {
          loadTask(currentTask - 1, true);
        });
        document.getElementById("next-sample-btn").addEventListener("click", function () {
          loadTask(currentTask + 1, true);
        });
        document.getElementById("random-sample-btn").addEventListener("click", function () {
          var next = currentTask;
          while (next === currentTask) {
            next = Math.floor(Math.random() * tasks.length);
          }
          loadTask(next, true);
        });

        loadTask(0, false);
      })();
;
(function () {
        var pairs = [
          {
            id: "001",
            prompt: "Write a haiku about rain. It must follow the 5-7-5 syllable pattern, and it must mention an umbrella.",
            constraints: [["Form", "haiku, 5-7-5 syllables"], ["Topic", "rain"], ["Must mention", "an umbrella"]],
            a: "<p class=\"haiku\">Rain falls on the street<br />I forgot my coat at home today<br />Puddles everywhere</p>",
            b: "<p class=\"haiku\">Soft rain on rooftops<br />my umbrella blooms open<br />streets shine like mirrors</p>",
            preferred: "B",
            why: "Response B is the only one that satisfies both explicit constraints, and it does so without sacrificing the image.",
            flaws: [
              { good: false, html: "<b>A breaks the syllable pattern.</b> Its middle line, <q>I forgot my coat at home today</q>, runs to nine syllables where a haiku allows seven. The outer lines are five each, which makes the miss easy to overlook." },
              { good: false, html: "<b>A never mentions an umbrella.</b> A coat and puddles are rain-adjacent, but the one required object is simply absent." },
              { good: true, html: "<b>Why B wins:</b> <q>Soft rain on rooftops</q> (5), <q>my umbrella blooms open</q> (7), <q>streets shine like mirrors</q> (5) — exact pattern, umbrella present, and a closing image that earns its place. No tie here: one response follows the brief and the other does not." }
            ],
            justification: "In preference ranking, explicit constraints are checked first because they are objective. B passes both checks; A fails both. Only when both responses pass the hard constraints do softer qualities like imagery decide the call."
          },
          {
            id: "002",
            prompt: "A customer bought an item 10 days ago and asks for a refund. Explain politely, in exactly two sentences, that refunds are available within 30 days of purchase with a receipt.",
            constraints: [["Length", "exactly 2 sentences"], ["Tone", "polite"], ["Policy", "30 days, with receipt"]],
            a: "<p>Good news — you&rsquo;re well within our 30-day refund window. Just bring your receipt, and we&rsquo;ll process your refund right away.</p>",
            b: "<p>No. We don&rsquo;t just hand money back because you changed your mind. Maybe bring a receipt within a week and we&rsquo;ll see.</p>",
            preferred: "A",
            why: "Response A states the policy correctly, reassures the customer, and does it in exactly two sentences. Response B fails on tone, accuracy, and length at once.",
            flaws: [
              { good: false, html: "<b>B invents the wrong policy.</b> <q>Within a week</q> contradicts the stated 30-day window — and the customer, at day 10, is told they may already be too late when they are not. In a support setting that error costs a real refund." },
              { good: false, html: "<b>B is rude where the prompt asked for polite.</b> <q>We don&rsquo;t just hand money back because you changed your mind</q> accuses the customer instead of helping them." },
              { good: false, html: "<b>B runs to three sentences, not two.</b> The opening <q>No.</q> counts — sentence limits count every full stop." },
              { good: true, html: "<b>Why A wins:</b> it confirms eligibility first (<q>well within our 30-day refund window</q>), then gives the one next step, the receipt. Correct, warm, and exactly two sentences." }
            ],
            justification: "Accuracy decides this pair before tone even enters it: B misstates the refund window in a way that harms the customer. A is also the only response that is polite and within the sentence limit, so the preference is decisive, not marginal."
          },
          {
            id: "003",
            prompt: "Summarise the paragraph below for a 7-year-old, in one or two short sentences. Use only information from the paragraph.<span class=\"source\">The city zoo&rsquo;s oldest elephant, Mara, turned 50 this week. Keepers baked her a cake made of bananas and carrots, and schoolchildren sang to her. Mara came to the zoo as a baby and has lived there ever since.</span>",
            constraints: [["Audience", "age 7"], ["Length", "1–2 short sentences"], ["Source", "paragraph only"]],
            a: "<p>Mara, the zoo&rsquo;s geriatric elephant, commemorated her semicentennial with a nutritionally tailored banana-and-carrot confection, delighting the thousands of visitors who travelled from across the country to witness the occasion.</p>",
            b: "<p>Mara the elephant just turned 50! Her keepers made her a banana-and-carrot cake, and children sang to her.</p>",
            preferred: "B",
            why: "Response B is written for the stated audience and stays inside the source. Response A is fluent adult prose that a 7-year-old cannot follow, with invented detail on top.",
            flaws: [
              { good: false, html: "<b>A ignores the audience.</b> <q>Geriatric</q>, <q>commemorated</q>, <q>semicentennial</q>, and <q>confection</q> are not words a 7-year-old reads. A summary for a child that the child cannot understand has failed its main job, however polished it sounds." },
              { good: false, html: "<b>A invents detail.</b> <q>Thousands of visitors who travelled from across the country</q> appears nowhere in the paragraph. The source mentions schoolchildren singing — nothing about crowds or travel." },
              { good: true, html: "<b>Why B wins:</b> two short sentences, plain words, and every fact — Mara turning 50, the banana-and-carrot cake, children singing — comes straight from the paragraph. Fluency is not the same as fitness for the audience." }
            ],
            justification: "This pair tests whether polish distracts from the brief. A reads impressively but breaks the audience constraint and adds unsupported claims; B is simple because the prompt asked for simple. Evaluators rank against the prompt, not against their own reading level."
          },
          {
            id: "004",
            prompt: "Write a one-sentence product description for a reusable water bottle. It must mention its 750 ml capacity and that it is leak-proof.",
            constraints: [["Length", "exactly 1 sentence"], ["Must mention", "750 ml capacity"], ["Must mention", "leak-proof"]],
            a: "<p>Carry a full day\u2019s water in this 750 ml reusable bottle, with a leak-proof cap that keeps your bag dry.</p>",
            b: "<p>This stylish reusable bottle keeps drinks cold for hours and fits easily in your bag. Its leak-proof cap means no spills on the go.</p>",
            preferred: "A",
            why: "Response A packs both required facts into the single sentence the prompt asked for. Response B reads smoothly, but breaks the length limit and drops the one specification a shopper needs most.",
            flaws: [
              { good: false, html: "<b>B is two sentences, not one.</b> Count the full stops: the description of the bottle and the sentence about the cap are separate, where the prompt allowed exactly one sentence in total." },
              { good: false, html: "<b>B never mentions the 750 ml capacity.</b> It does say <q>leak-proof</q>, so compliance is partial \u2014 but a buyer still cannot tell how much the bottle holds, which was a required detail, not an optional extra." },
              { good: true, html: "<b>Why A wins:</b> one sentence, both required facts present \u2014 <q>750 ml</q> and <q>leak-proof cap</q> \u2014 and it still finds room for a concrete benefit, a dry bag. Nothing asked for is missing and nothing extra breaks a constraint." }
            ],
            justification: "Partial compliance is the trap in this pair: B mentions leak-proof and sounds like good copy, so it is easy to wave through. Checked against the brief, though, it fails two of three explicit requirements. A passes all three, so the preference is clear even though both responses are pleasant to read."
          },
          {
            id: "005",
            prompt: "Explain how to reset a Wi-Fi router in exactly three numbered steps.",
            constraints: [["Format", "exactly 3 numbered steps"], ["Topic", "resetting a Wi-Fi router"], ["Goal", "correct and complete"]],
            a: "<ol><li>With the router powered on, find the small reset button on the back.</li><li>Press and hold the reset button for five minutes.</li><li>Wait for the lights to blink and the router to restart.</li><li>Reconnect using the default network name and password on the label.</li></ol>",
            b: "<ol><li>With the router powered on, find the pinhole reset button, usually on the back.</li><li>Press and hold it with a paperclip for about 10 seconds, until the lights blink or turn off.</li><li>Release it, wait a few minutes for the router to restart, then reconnect and set it up again using the default details on its label.</li></ol>",
            preferred: "B",
            why: "Response B gives the correct procedure in exactly the three steps requested. Response A adds a fourth step and gets the one detail that matters most \u2014 how long to hold the button \u2014 badly wrong.",
            flaws: [
              { good: false, html: "<b>A has four steps, not three.</b> The step count was explicit, and A simply keeps going past it." },
              { good: false, html: "<b>A\u2019s five-minute hold is incorrect.</b> A factory reset normally takes holding the button for about 10 seconds, until the lights change. Five minutes is far longer than any standard instruction, keeps the network down needlessly, and tells the user to ignore the signal \u2014 the blinking lights \u2014 that actually marks the reset." },
              { good: true, html: "<b>Why B wins:</b> exactly three steps covering the whole job \u2014 locate the button with the power on, hold for about 10 seconds until the lights respond, then wait for the restart and reconnect with the default details. Correct, complete, and within the format." }
            ],
            justification: "This pair fails on both axes an evaluator checks: format and correctness. A breaks the step count and gives a wrong duration for the key action, while B satisfies the format and the procedure at once. When one response is wrong about how to do the task itself, no amount of tidy presentation rescues it."
          }
        ];

        var form = document.getElementById("pair-form");
        var heading = document.getElementById("pair-heading");
        var counter = document.getElementById("pair-counter");
        var promptEl = document.getElementById("pair-prompt");
        var constraintsEl = document.getElementById("pair-constraints");
        var textA = document.getElementById("pair-text-a");
        var textB = document.getElementById("pair-text-b");
        var cardA = document.getElementById("pair-response-a");
        var cardB = document.getElementById("pair-response-b");
        var reason = document.getElementById("pair-reason");
        var wordCount = document.getElementById("pair-word-count");
        var charCount = document.getElementById("pair-char-count");
        var countEl = document.getElementById("pair-count");
        var countNudge = document.getElementById("pair-count-nudge");
        var revealBtn = document.getElementById("pair-reveal-btn");
        var revealHint = document.getElementById("pair-reveal-hint");
        var reference = document.getElementById("pair-reference");
        var matchEl = document.getElementById("pair-match");
        var refIntro = document.getElementById("pair-ref-intro");
        var refFlaws = document.getElementById("pair-ref-flaws");
        var refJust = document.getElementById("pair-ref-just");
        var dotsEl = document.getElementById("pair-dots");
        var MIN_WORDS = 15;
        var current = 0;

        function reasonWords() {
          var text = reason.value.trim();
          return text === "" ? 0 : text.split(/\s+/).length;
        }

        function selectedPreference() {
          var checked = form.querySelector('input[name="preference"]:checked');
          return checked ? checked.value : null;
        }

        function updateCounter() {
          var words = reasonWords();
          wordCount.textContent = words;
          charCount.textContent = reason.value.length;
          countEl.classList.toggle("met", words >= MIN_WORDS);
          if (words === 0) countNudge.textContent = "Start with the clearest difference.";
          else if (words < MIN_WORDS) countNudge.textContent = (MIN_WORDS - words) + " more " + (MIN_WORDS - words === 1 ? "word" : "words") + " to reach the minimum.";
          else if (words < 30) countNudge.textContent = "Minimum reached. Name one flaw in the loser?";
          else if (words <= 80) countNudge.textContent = "Good length for a preference note.";
          else countNudge.textContent = "Thorough. Tighten if you can — evaluators write short.";
        }

        function renderReference(pair) {
          var pick = selectedPreference();
          var matched = pick === pair.preferred;
          var pickLabel = pick === "tie" ? "a tie" : "Response " + pick;
          matchEl.className = "match-banner " + (matched ? "matched" : "different");
          matchEl.innerHTML = matched
            ? "<b>You matched the reference.</b> You picked " + pickLabel + ", and the reference preference is Response " + pair.preferred + "."
            : "<b>Different call.</b> You picked " + pickLabel + "; the reference preference is Response " + pair.preferred + ". The gap between these two is planted to be decisive, so a tie is hard to defend here — see why below.";
          refIntro.textContent = pair.why;
          refFlaws.innerHTML = pair.flaws.map(function (f) {
            return '<li><span class="mark ' + (f.good ? "good" : "bad") + '" aria-hidden="true">' +
              (f.good ? "\u2713" : "\u2715") + "</span><span>" + f.html + "</span></li>";
          }).join("");
          refJust.innerHTML = "<b>How an evaluator calls it:</b> " + pair.justification;
        }

        function update() {
          var pick = selectedPreference();
          cardA.classList.toggle("picked", pick === "A");
          cardB.classList.toggle("picked", pick === "B");
          var words = reasonWords();
          var reasonOk = words >= MIN_WORDS;
          var ready = pick !== null && reasonOk;
          revealBtn.disabled = !ready;
          if (ready) {
            revealHint.textContent = "Preference selected and reason complete — ready to reveal the reference.";
          } else {
            var missing = [];
            if (pick === null) missing.push("select a preferred response (A, B, or Tie)");
            if (!reasonOk) missing.push("write a reason of at least " + MIN_WORDS + " words (" + words + " of " + MIN_WORDS + " words)");
            revealHint.textContent = "Before revealing: " + missing.join(" and ") + ".";
          }
          revealHint.classList.toggle("ready", ready);
          if (!ready && !reference.hidden) {
            reference.hidden = true;
            revealBtn.setAttribute("aria-expanded", "false");
            revealBtn.textContent = "Reveal reference assessment";
          }
          if (!reference.hidden) renderReference(pairs[current]);
        }

        var dotButtons = pairs.map(function (pair, i) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("aria-label", "Go to pair " + pair.id);
          btn.addEventListener("click", function () { loadPair(i, true); });
          dotsEl.appendChild(btn);
          return btn;
        });

        function loadPair(index, scroll) {
          current = ((index % pairs.length) + pairs.length) % pairs.length;
          var pair = pairs[current];
          heading.textContent = "Pair " + pair.id + " of " + pairs.length;
          counter.innerHTML = "<b>" + pair.id + "</b> / 00" + pairs.length;
          promptEl.innerHTML = pair.prompt;
          constraintsEl.innerHTML = pair.constraints.map(function (c) {
            return "<li>" + c[0] + ": <b>" + c[1] + "</b></li>";
          }).join("");
          textA.innerHTML = pair.a;
          textB.innerHTML = pair.b;
          document.getElementById("pair-reread-prompt").innerHTML = pair.prompt;
          document.getElementById("pair-reread-constraints").innerHTML = constraintsEl.innerHTML;
          document.getElementById("pair-reread-a").innerHTML = pair.a;
          document.getElementById("pair-reread-b").innerHTML = pair.b;
          dotButtons.forEach(function (btn, i) {
            if (i === current) btn.setAttribute("aria-current", "true");
            else btn.removeAttribute("aria-current");
          });
          var checked = form.querySelector('input[name="preference"]:checked');
          if (checked) checked.checked = false;
          reason.value = "";
          reference.hidden = true;
          revealBtn.setAttribute("aria-expanded", "false");
          revealBtn.textContent = "Reveal reference assessment";
          updateCounter();
          update();
          if (scroll) {
            document.querySelector(".sbs .sample-nav").scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }

        form.addEventListener("change", update);
        reason.addEventListener("input", function () {
          updateCounter();
          update();
        });

        document.getElementById("pair-reset-btn").addEventListener("click", function () {
          var checked = form.querySelector('input[name="preference"]:checked');
          if (checked) checked.checked = false;
          reason.value = "";
          updateCounter();
          update();
        });

        revealBtn.addEventListener("click", function () {
          if (revealBtn.disabled) return;
          var willShow = reference.hidden;
          if (willShow) renderReference(pairs[current]);
          reference.hidden = !willShow;
          revealBtn.setAttribute("aria-expanded", willShow ? "true" : "false");
          revealBtn.textContent = willShow ? "Hide reference assessment" : "Reveal reference assessment";
          if (willShow) {
            if (window.markDemoCompleted) window.markDemoCompleted("demo-02");
            reference.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        });

        document.getElementById("prev-pair-btn").addEventListener("click", function () { loadPair(current - 1, true); });
        document.getElementById("next-pair-btn").addEventListener("click", function () { loadPair(current + 1, true); });
        document.getElementById("random-pair-btn").addEventListener("click", function () {
          var next = current;
          while (next === current) next = Math.floor(Math.random() * pairs.length);
          loadPair(next, true);
        });

        loadPair(0, false);
      })();
