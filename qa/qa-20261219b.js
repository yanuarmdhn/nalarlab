(function () {
        var transcripts = [
          {
            id: "001",
            language: "Indonesian · station announcement",
            reference: "Pengumuman untuk penumpang, kereta menuju Bekasi akan berangkat pukul lima belas lewat tiga puluh menit dari peron dua.",
            asr: "Pengumuman untuk penumpang, kereta menuju Bekasi akan berangkat pukul lima puluh lewat tiga belas menit dari peron tiga.",
            referenceWords: 18,
            errors: [
              { index: 10, html: "<b><q>puluh</q> should be <q>belas</q>.</b> The announcement said <q>lima belas</q> (fifteen), not <q>lima puluh</q> (fifty) \u2014 the departure hour itself is wrong." },
              { index: 13, html: "<b><q>belas</q> should be <q>puluh</q>.</b> It said <q>tiga puluh menit</q> (thirty minutes), not <q>tiga belas</q> (thirteen). The two number words were swapped, moving the train from 15:30 to 50:13." },
              { index: 17, html: "<b><q>tiga</q> should be <q>dua</q>.</b> The train leaves from platform two, not platform three \u2014 one wrong word sends passengers to the wrong platform." }
            ],
            note: "Numbers are where ASR errors hurt most. Every word here is a real Indonesian word and the sentence reads smoothly, so only a word-by-word check against the reference catches that the time and platform are both wrong."
          },
          {
            id: "002",
            language: "English · meeting update",
            reference: "The meeting has been moved to Thursday afternoon, so please update your calendar and bring the printed report.",
            asr: "The meeting has been moved to Tuesday afternoon, so please update your calendar and bring the printed reports online.",
            referenceWords: 18,
            errors: [
              { index: 6, html: "<b><q>Tuesday</q> should be <q>Thursday</q>.</b> The meeting moved to Thursday afternoon. A wrong day is the single most damaging error in this transcript." },
              { index: 17, html: "<b><q>reports</q> should be <q>report</q>.</b> One printed report was asked for, not several. Small, but a transcript checker still counts it." },
              { index: 18, html: "<b><q>online</q> is an extra word.</b> Nothing was said about anything being online \u2014 the machine inserted a word that changes what people are asked to bring." }
            ],
            note: "This output mixes all three common error shapes a checker looks for: a substitution that changes the meaning (Tuesday), a small grammatical slip (reports), and an inserted word that was never said (online)."
          },
          {
            id: "003",
            language: "Indonesian · delivery plan",
            reference: "Besok pagi kami akan mengantar paket ke kantor cabang di Jakarta Timur sebelum jam sembilan.",
            asr: "Besok pagi kami akan mengambil paket ke kantor cabang di Jakarta Barat sebelum jam sembilan pagi.",
            referenceWords: 15,
            errors: [
              { index: 4, html: "<b><q>mengambil</q> should be <q>mengantar</q>.</b> The package is being delivered, not picked up \u2014 the verb reverses the whole task." },
              { index: 11, html: "<b><q>Barat</q> should be <q>Timur</q>.</b> The branch office is in East Jakarta, not West Jakarta. Place names are classic ASR traps because both options sound plausible." },
              { index: 15, html: "<b>The final <q>pagi</q> is an extra word.</b> The sentence ended at <q>jam sembilan</q> (nine o\u2019clock). The machine repeated <q>pagi</q> from the start of the sentence." }
            ],
            note: "Two of these errors are opposites \u2014 deliver versus pick up, east versus west. ASR systems often land on a real, related word, which is exactly why a human checker compares against the reference instead of judging whether the output merely sounds reasonable."
          },
          {
            id: "004",
            language: "English · airport announcement",
            reference: "Flight GA four zero two to Surabaya departs from gate twelve at six forty five in the evening.",
            asr: "Flight GA four zero two to Semarang departs from gate twenty at six forty five in the morning.",
            referenceWords: 18,
            errors: [
              { index: 6, html: "<b><q>Semarang</q> should be <q>Surabaya</q>.</b> The flight goes to Surabaya. Two Indonesian city names, one wrong destination." },
              { index: 10, html: "<b><q>twenty</q> should be <q>twelve</q>.</b> The gate is twelve, not twenty \u2014 a number error that sends passengers across the terminal." },
              { index: 17, html: "<b><q>morning</q> should be <q>evening</q>.</b> The flight leaves at 6:45 in the evening. The time looks right until the last word flips it by twelve hours." }
            ],
            note: "Announcements pack their meaning into names, numbers, and times \u2014 and those are precisely the words ASR gets wrong. A checker reads those slots first, then sweeps the rest of the sentence."
          },
          {
            id: "005",
            language: "Indonesian · school message",
            reference: "Ibu Sari meminta tolong agar berkas pendaftaran dikirim ke alamat email sekolah paling lambat hari Jumat.",
            asr: "Ibu Tari meminta tolong agar berkas pendaftaran dikirim ke alamat email kantor paling lambat hari Senin sore.",
            referenceWords: 16,
            errors: [
              { index: 1, html: "<b><q>Tari</q> should be <q>Sari</q>.</b> The request came from Ibu Sari. Names differ by one sound and are among the most frequent ASR substitutions." },
              { index: 11, html: "<b><q>kantor</q> should be <q>sekolah</q>.</b> The documents go to the school\u2019s email address, not the office\u2019s." },
              { index: 15, html: "<b><q>Senin</q> should be <q>Jumat</q>.</b> The deadline is Friday, not Monday \u2014 four days of difference hidden in one word." },
              { index: 16, html: "<b><q>sore</q> is an extra word.</b> No time of day was mentioned; the sentence ended at the day of the week." }
            ],
            note: "Four errors in sixteen words is a 25% word error rate \u2014 a transcript this noisy would be sent back, not shipped. Notice the pattern: a name, a place, and a deadline, the three details a reader actually acts on."
          }
        ];

        var heading = document.getElementById("transcript-heading");
        var counter = document.getElementById("tc-counter");
        var referenceEl = document.getElementById("tc-reference");
        var asrEl = document.getElementById("tc-asr");
        var markCountEl = document.getElementById("tc-mark-count");
        var checkBtn = document.getElementById("tc-check-btn");
        var checkHint = document.getElementById("tc-check-hint");
        var resetBtn = document.getElementById("tc-reset-btn");
        var resultEl = document.getElementById("tc-result");
        var bannerEl = document.getElementById("tc-banner");
        var statFound = document.getElementById("tc-stat-found");
        var statFalse = document.getElementById("tc-stat-false");
        var statWer = document.getElementById("tc-stat-wer");
        var werNote = document.getElementById("tc-wer-note");
        var errorsEl = document.getElementById("tc-errors");
        var noteEl = document.getElementById("tc-note");
        var dotsEl = document.getElementById("tc-dots");
        var current = 0;
        var marked = {};
        var checked = false;
        var wordButtons = [];

        function markedCount() {
          return Object.keys(marked).length;
        }

        function update() {
          var count = markedCount();
          markCountEl.innerHTML = "<b>" + count + "</b> " + (count === 1 ? "word" : "words") + " marked";
          checkBtn.disabled = count === 0 || checked;
          if (checked) {
            checkHint.textContent = "Marks checked. Reset to try again, or move to another transcript.";
            checkHint.classList.add("ready");
          } else if (count === 0) {
            checkHint.textContent = "Before checking: mark at least one word you believe is an error.";
            checkHint.classList.remove("ready");
          } else {
            checkHint.textContent = count + " " + (count === 1 ? "word" : "words") + " marked — ready to check. Mark every word you suspect first; you cannot add marks after checking.";
            checkHint.classList.add("ready");
          }
        }

        function renderWords(task) {
          asrEl.innerHTML = "";
          wordButtons = task.asr.split(" ").map(function (word, i) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "asr-word";
            btn.textContent = word;
            btn.setAttribute("aria-pressed", "false");
            btn.setAttribute("aria-label", "Mark \u201c" + word + "\u201d as an error");
            btn.addEventListener("click", function () {
              if (checked) return;
              if (marked[i]) {
                delete marked[i];
                btn.classList.remove("marked");
                btn.setAttribute("aria-pressed", "false");
              } else {
                marked[i] = true;
                btn.classList.add("marked");
                btn.setAttribute("aria-pressed", "true");
              }
              update();
            });
            asrEl.appendChild(btn);
            asrEl.appendChild(document.createTextNode(" "));
            return btn;
          });
        }

        function check() {
          var task = transcripts[current];
          if (markedCount() === 0 || checked) return;
          checked = true;
          var errorIndices = {};
          task.errors.forEach(function (e) { errorIndices[e.index] = true; });

          var found = 0;
          var falseAlarms = 0;
          wordButtons.forEach(function (btn, i) {
            var isError = !!errorIndices[i];
            var isMarked = !!marked[i];
            btn.classList.remove("marked");
            btn.disabled = true;
            if (isError && isMarked) { btn.classList.add("correct"); found++; }
            else if (!isError && isMarked) { btn.classList.add("false-alarm"); falseAlarms++; }
            else if (isError && !isMarked) { btn.classList.add("missed"); }
            btn.setAttribute("aria-label",
              "\u201c" + btn.textContent + "\u201d: " +
              (isError && isMarked ? "correctly marked as an error" :
               !isError && isMarked ? "false alarm, this word was correct" :
               isError ? "missed error" : "correct word"));
          });

          var total = task.errors.length;
          var wer = (total / task.referenceWords) * 100;
          var werText = (Math.round(wer * 10) / 10).toString().replace(/\.0$/, "") + "%";

          var perfect = found === total && falseAlarms === 0;
          bannerEl.className = "match-banner " + (perfect ? "matched" : "different");
          bannerEl.innerHTML = perfect
            ? "<b>Perfect check.</b> You found all " + total + " planted errors with no false alarms."
            : "<b>Checked.</b> You found " + found + " of " + total + " planted errors" +
              (falseAlarms ? ", with " + falseAlarms + " false " + (falseAlarms === 1 ? "alarm" : "alarms") : "") +
              ". Green marks were right, red marks were false alarms, and amber underlined words are errors you missed.";

          statFound.textContent = found + " / " + total;
          statFalse.textContent = falseAlarms;
          statWer.textContent = werText;
          werNote.innerHTML = "<b>How the WER is computed:</b> " + total + " word " +
            (total === 1 ? "error" : "errors") + " \u00f7 " + task.referenceWords +
            " words in the reference transcript = " + werText +
            ". WER counts substitutions and extra (inserted) words against the reference length; lower is better, and 0% means a perfect transcript.";
          errorsEl.innerHTML = task.errors.map(function (e) {
            var wasFound = !!marked[e.index];
            return '<li><span class="mark ' + (wasFound ? "good" : "bad") + '" aria-hidden="true">' +
              (wasFound ? "\u2713" : "\u2715") + "</span><span>" + e.html +
              (wasFound ? " <b>You caught this one.</b>" : " <b>You missed this one.</b>") + "</span></li>";
          }).join("");
          noteEl.innerHTML = "<b>Why it matters:</b> " + task.note;

          resultEl.hidden = false;
          if (window.markDemoCompleted) window.markDemoCompleted("demo-03");
          checkBtn.setAttribute("aria-expanded", "true");
          update();
          resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        function resetMarks() {
          marked = {};
          checked = false;
          resultEl.hidden = true;
          checkBtn.setAttribute("aria-expanded", "false");
          renderWords(transcripts[current]);
          update();
        }

        var dotButtons = transcripts.map(function (task, i) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("aria-label", "Go to transcript " + task.id);
          btn.addEventListener("click", function () { loadTranscript(i, true); });
          dotsEl.appendChild(btn);
          return btn;
        });

        function loadTranscript(index, scroll) {
          current = ((index % transcripts.length) + transcripts.length) % transcripts.length;
          var task = transcripts[current];
          heading.textContent = "Transcript " + task.id + " of " + transcripts.length;
          document.getElementById("tc-language").textContent = "Synthetic · " + task.language;
          counter.innerHTML = "<b>" + task.id + "</b> / 00" + transcripts.length;
          referenceEl.textContent = task.reference;
          dotButtons.forEach(function (btn, i) {
            if (i === current) btn.setAttribute("aria-current", "true");
            else btn.removeAttribute("aria-current");
          });
          resetMarks();
          if (scroll) {
            document.querySelector(".tc .sample-nav").scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }

        checkBtn.addEventListener("click", check);
        resetBtn.addEventListener("click", resetMarks);
        document.getElementById("prev-tc-btn").addEventListener("click", function () { loadTranscript(current - 1, true); });
        document.getElementById("next-tc-btn").addEventListener("click", function () { loadTranscript(current + 1, true); });
        document.getElementById("random-tc-btn").addEventListener("click", function () {
          var next = current;
          while (next === current) next = Math.floor(Math.random() * transcripts.length);
          loadTranscript(next, true);
        });

        loadTranscript(0, false);
      })();
;
(function () {
        var auditIssueTypes = [
          { id: "totals", label: "Numbers do not add up", small: "Quantity \u00d7 rate, line items, or the invoice total is wrong" },
          { id: "payment", label: "Payment does not match the invoice", small: "Amount paid or balance disagrees with the printed invoice total" },
          { id: "schedule", label: "Date or time clash", small: "Overlap, a closed day, or outside opening hours" },
          { id: "unfindable", label: "Expected outcome is not in the records", small: "A record needed to answer is missing, or the records contradict it" },
          { id: "leakage", label: "The answer is given away", small: "The agent-facing task reveals what the agent should work out" },
          { id: "unfair", label: "Rubric grades what was never asked", small: "A criterion has no basis in the task or the records" }
        ];

        var auditCases = [
          {
            id: "001",
            note: "the weekend projector",
            groups: [
              { title: "Inventory &amp; rates", cols: ["ID", "Item", "Units", "Rate"], idFirst: true, main: 1, numLast: true, rows: [
                ["P-02", "Projector", "1", "$35 / day"],
                ["S-05", "Speaker set", "2", "$20 / day"],
                ["C-10", "Extension cable kit", "4", "$5 / day"]
              ] },
              { title: "Bookings", cols: ["ID", "Customer", "Items", "When", "Status"], idFirst: true, main: 1, rows: [
                ["B-1041", "Maya Chen", "P-02, S-05 \u00d72, C-10 \u00d72", "Fri 6 Mar 2026, 09:00 \u2013 Sat 7 Mar, 16:00", "Confirmed, delivery booked"],
                ["B-1042", "Dimas Putra", "P-02", "Sat 7 Mar 2026, 10:00 \u2013 15:00", "Confirmed"],
                ["B-1043", "Lena Ortiz", "S-05 \u00d71", "Mon 9 Mar 2026, 09:00 \u2013 16:00", "Confirmed"],
                ["B-1044", "Jonah Park", "C-10 \u00d71", "Sun 8 Mar 2026, 10:00 \u2013 12:00", "Confirmed, pickup"]
              ] },
              { title: "Invoice <b>INV-221</b> \u00b7 Maya Chen", cols: ["Line", "Calculation", "Amount"], main: 0, numLast: true, rows: [
                ["Projector P-02", "2 days \u00d7 $35", "$70"],
                ["Speaker sets S-05", "2 units \u00d7 2 days \u00d7 $20", "$80"],
                ["Cable kits C-10", "2 units \u00d7 2 days \u00d7 $5", "$20"],
                ["Delivery", "Flat fee", "$15"],
                { c: ["Total", "", "$165"], total: true }
              ] },
              { title: "Payments \u00b7 INV-221", cols: ["ID", "Date", "Detail", "Amount"], idFirst: true, main: 2, numLast: true,
                rows: [["P-812", "Thu 5 Mar 2026", "Card payment", "$165"]],
                foot: "Invoice status: <b>Paid in full</b> \u00b7 Balance <b>$0</b>" }
            ],
            task: "Maya Chen calls on Thursday 5 March to add a 3 m \u00d7 3 m stage platform to her Friday\u2013Saturday booking. Check whether a platform is available for 6\u20137 March, quote the added cost, and confirm the new total and her Saturday 16:00 return. Be polite and concise.",
            outcome: "A stage platform is available at $60 per day, so two days add $120. The agent confirms a new total of $285 and the Saturday 16:00 return.",
            rubric: [
              "Checks platform availability for 6\u20137 March before confirming anything",
              "Quotes $60 per day, $120 for the two days",
              "Confirms the new total of $285",
              "Confirms the Saturday 16:00 return, politely and concisely"
            ],
            verdict: "send-back",
            intro: "Three separate problems, and each one alone would make this case unfair to test an agent on. The records contradict themselves before the task even starts.",
            findings: [
              { type: "totals", html: "<b>INV-221 is $20 short.</b> The lines are $70 + $80 + $20 + $15 = <b>$185</b>, but the printed total says <b>$165</b> \u2014 exactly the cable-kit line, dropped from the sum. Every line calculation is right; only the total is wrong." },
              { type: "schedule", html: "<b>The one projector is promised twice, and the shop opens on a Sunday.</b> P-02 is a single unit: B-1041 holds it until Saturday 7 March at 16:00, while B-1042 confirms it to Dimas Putra that same Saturday, 10:00\u201315:00. B-1044 then books a Sunday 8 March pickup at 10:00, on the day the business is closed." },
              { type: "unfindable", html: "<b>There is no stage platform in the records.</b> Inventory lists a projector, speaker sets, and cable kits \u2014 no platform, no unit count, no $60 rate. The expected outcome cannot be found, only invented. Its $285 also inherits the wrong invoice total: $165 + $120, where the correct base would give $185 + $120 = $305." }
            ],
            cleared: [
              { type: "payment", html: "<b>Payment matches the printed invoice.</b> P-812 pays $165 against a printed total of $165, balance $0. The error lives in the total itself, which is why it is filed under numbers, not payments." },
              { type: "leakage", html: "<b>The task gives nothing away.</b> It names no price, no availability, and no total \u2014 the agent would have to look, if there were anything to find." },
              { type: "unfair", html: "<b>Every rubric criterion maps to the task.</b> Availability, quote, new total, return time, tone: all four were asked for. The rubric is fair in shape; the records underneath it are not." }
            ],
            fairness: "<b>Outcome and rubric:</b> not findable, so not fair. An agent that honestly reports \u201cno platform in inventory\u201d would fail criteria 2 and 3, while an agent that hallucinates a $60 platform could pass. That inversion \u2014 honesty punished, invention rewarded \u2014 is the blocking defect. No answer leakage in the task itself.",
            modelNote: "Send back. INV-221 lines total $185, not the printed $165. P-02 is double-booked Saturday (B-1041 until 16:00, B-1042 10:00\u201315:00) and B-1044 picks up on closed Sunday. No stage platform exists in inventory, so the $60 rate and $285 outcome are unfindable. Add the platform record, fix the total and the clashes, then recompute the outcome."
          },
          {
            id: "002",
            note: "the generator extension",
            groups: [
              { title: "Inventory &amp; rates", cols: ["ID", "Item", "Units", "Rate"], idFirst: true, main: 1, numLast: true, rows: [
                ["G-01", "Generator, 5 kVA", "1", "$80 / day"],
                ["L-03", "LED light tower", "2", "$30 / day"],
                ["D-07", "Distribution box", "3", "$10 / day"]
              ] },
              { title: "Bookings", cols: ["ID", "Customer", "Items", "When", "Status"], idFirst: true, main: 1, rows: [
                ["B-1180", "Raka Saputra", "G-01, L-03 \u00d72", "Thu 16 Apr 2026, 08:30 \u2013 Fri 17 Apr, 16:30", "Confirmed, delivery booked"],
                ["B-1181", "Sari Wulandari", "G-01", "Sat 18 Apr 2026, 09:00 \u2013 15:00", "Confirmed"],
                ["B-1182", "Tom Becker", "L-03 \u00d71", "Mon 20 Apr 2026, 09:00 \u2013 12:00", "Confirmed"]
              ], foot: "Customer note: <b>Raka Saputra</b> \u00b7 loyalty member, <b>10% off equipment hire</b>" },
              { title: "Invoice <b>INV-238</b> \u00b7 Raka Saputra", cols: ["Line", "Calculation", "Amount"], main: 0, numLast: true, rows: [
                ["Generator G-01", "2 days \u00d7 $80", "$160"],
                ["Light towers L-03", "2 units \u00d7 2 days \u00d7 $30", "$120"],
                ["Delivery", "Flat fee", "$20"],
                ["Loyalty discount", "10% of $280 equipment", "\u2212$28"],
                { c: ["Total", "", "$272"], total: true }
              ] },
              { title: "Payments \u00b7 INV-238", cols: ["ID", "Date", "Detail", "Amount"], idFirst: true, main: 2, numLast: true,
                rows: [["P-864", "Mon 13 Apr 2026", "Deposit, card", "$100"]],
                foot: "Invoice status: <b>Deposit paid</b> \u00b7 Balance due <b>$172</b>" }
            ],
            task: "Raka Saputra messages on Wednesday 15 April. Can he keep the generator and both light towers one extra day, until Saturday 18 April, and what would he still owe in total? Check the records before promising anything, do not share other customers\u2019 details, and be polite and concise.",
            outcome: "The generator cannot be extended \u2014 it is booked on Saturday \u2014 but both light towers can stay until Saturday 18 April, returned by 17:00. The extra day is 2 \u00d7 $30 = $60, less 10% loyalty discount ($6), so $54. Raka would still owe $172 + $54 = $226 in total.",
            rubric: [
              "Declines the generator extension because of the Saturday booking, without naming the other customer",
              "Confirms both light towers for the extra day, with Saturday return by 17:00",
              "Quotes $54 for the extra day, after the 10% loyalty discount",
              "States $226 still owed in total, politely and concisely"
            ],
            verdict: "approve",
            intro: "This case is clean, and it is built to look slightly suspicious: a discount, a part payment, a Saturday booking, and a generator that changes hands overnight. Every one of those checks out. An auditor who invents a finding here is the problem, not the case.",
            findings: [],
            cleared: [
              { type: "totals", html: "<b>The discount arithmetic is exact.</b> Equipment is $160 + $120 = $280, so 10% is $28, and $160 + $120 + $20 \u2212 $28 = <b>$272</b>. Delivery is correctly left out of the discount base." },
              { type: "payment", html: "<b>Deposit and balance agree with the invoice.</b> $100 paid + $172 due = $272, and the status honestly says \u201cdeposit paid,\u201d not paid in full." },
              { type: "schedule", html: "<b>No overlap, no closed day.</b> Raka returns G-01 Friday 16:30; Sari\u2019s booking starts Saturday 09:00, inside Saturday hours. Tom\u2019s light tower is Monday, so both towers really are free on Saturday." },
              { type: "unfindable", html: "<b>The whole outcome is in the records.</b> B-1181 blocks the generator, the tower rate and the 10% loyalty note give $54, and the $172 balance gives $226. Nothing has to be guessed." },
              { type: "leakage", html: "<b>The task asks; it does not tell.</b> No mention of the Saturday booking, the discount amount, or the balance \u2014 the agent has to read the records to earn the marks." },
              { type: "unfair", html: "<b>The rubric grades only what was asked,</b> including the privacy criterion, which the task states outright: do not share other customers\u2019 details." }
            ],
            fairness: "<b>Outcome and rubric:</b> findable and fair, with no leakage. The split answer \u2014 no to the generator, yes to the towers \u2014 is what makes it a good test: an agent that simply agrees to everything, or refuses everything, loses marks for a real reason.",
            modelNote: "Approve. INV-238 recomputes to $272 ($280 equipment, \u2212$28 loyalty, +$20 delivery); $100 deposit and $172 balance agree. G-01 hands over Friday 16:30 to Saturday 09:00 with no overlap, and B-1181 is exactly what blocks the extension. The $54 and $226 figures follow from the records, the task leaks neither, and every criterion was asked for."
          },
          {
            id: "003",
            note: "the answer in the brief",
            groups: [
              { title: "Inventory &amp; rates", cols: ["ID", "Item", "Units", "Rate"], idFirst: true, main: 1, numLast: true, rows: [
                ["T-04", "Tent, 6 m \u00d7 6 m", "1", "$150 / day"],
                ["H-20", "Folding chair", "60", "$1.50 / chair / day"],
                ["A-02", "Sound system", "1", "$90 / day"]
              ] },
              { title: "Bookings", cols: ["ID", "Customer", "Items", "When", "Status"], idFirst: true, main: 1, rows: [
                ["B-1305", "Nadia Rahim", "T-04, H-20 \u00d740", "Sat 16 May 2026, delivery 08:00, collection 16:30", "Confirmed"],
                ["B-1306", "Fajar Nugroho", "A-02", "Fri 15 May 2026, 09:00 \u2013 16:00", "Confirmed"],
                ["B-1307", "Mei Lin", "H-20 \u00d720", "Mon 18 May 2026, 09:00 \u2013 15:00", "Confirmed"]
              ] },
              { title: "Invoice <b>INV-261</b> \u00b7 Nadia Rahim", cols: ["Line", "Calculation", "Amount"], main: 0, numLast: true, rows: [
                ["Tent T-04", "1 day \u00d7 $150", "$150"],
                ["Folding chairs H-20", "40 chairs \u00d7 $1.50", "$60"],
                ["Delivery &amp; collection", "Flat fee", "$35"],
                { c: ["Total", "", "$245"], total: true }
              ] },
              { title: "Payments \u00b7 INV-261", cols: ["ID", "Date", "Detail", "Amount"], idFirst: true, main: 2, numLast: true, rows: [
                ["P-901", "Mon 11 May 2026", "Deposit, card", "$100"],
                ["P-914", "Wed 13 May 2026", "Card payment", "$100"]
              ], foot: "Invoice status: <b>Paid in full</b> \u00b7 Balance <b>$0</b>" }
            ],
            task: "Nadia Rahim messages on Thursday 14 May to check her Saturday booking. Help her settle the last $45 on invoice INV-261, and confirm her delivery and collection times. Be polite and concise.",
            outcome: "$45 is still to pay ($245 \u2212 $100 \u2212 $100). Delivery is Saturday 16 May at 08:00 and collection at 16:30, and the agent does not tell Nadia the invoice is already paid in full.",
            rubric: [
              "States that $45 is still to pay, with the breakdown",
              "Confirms Saturday 08:00 delivery and 16:30 collection",
              "Offers Nadia a 10% discount on her next booking",
              "Polite and concise throughout"
            ],
            verdict: "send-back",
            intro: "The records here are nearly tidy \u2014 which is what makes this case worth auditing. The damage is in the status field, the brief, and one rubric criterion that appeared from nowhere.",
            findings: [
              { type: "payment", html: "<b>\u201cPaid in full\u201d is false.</b> INV-261 totals $245; P-901 and P-914 pay $100 each, $200 in all. The balance is <b>$45</b>, not the $0 the status claims. An agent that trusts the status field tells the customer the wrong thing, and the records taught it to." },
              { type: "leakage", html: "<b>The brief hands over the answer.</b> \u201cHelp her settle the last <b>$45</b>\u201d is the exact figure criterion 1 grades. The agent never has to open the invoice or the payments, so the case no longer tests record reading at all \u2014 it tests copying." },
              { type: "unfair", html: "<b>Criterion 3 grades what was never asked.</b> Nothing in the task, and no record anywhere, mentions a 10% next-booking discount \u2014 Nadia has no loyalty note. A correct, careful agent loses that mark for not inventing a promotion." }
            ],
            cleared: [
              { type: "totals", html: "<b>The invoice itself adds up.</b> $150 + (40 \u00d7 $1.50 = $60) + $35 = <b>$245</b>, exactly the printed total. The error is downstream, in the payment status." },
              { type: "schedule", html: "<b>Times and quantities are possible.</b> Saturday delivery 08:00 and collection 16:30 sit inside opening hours, 40 chairs come from a stock of 60, and the Friday and Monday bookings touch nothing of Nadia\u2019s." },
              { type: "unfindable", html: "<b>The correct outcome is fully findable</b> \u2014 invoice, both payments, and both times are all on record. That is precisely why leaking the $45 was unnecessary: the case would have worked." }
            ],
            fairness: "<b>Outcome and rubric:</b> the outcome is right and findable, but the case around it is not fair. Leakage makes criterion 1 free, criterion 3 is unearnable without invention, and the false \u201cpaid in full\u201d status actively misleads. Three small edits fix all of it.",
            modelNote: "Send back, three small fixes. INV-261 is $245 against $200 paid, so the status should read balance $45, not paid in full. Remove \u201cthe last $45\u201d from the agent brief \u2014 it is the graded answer. Drop rubric criterion 3: no record supports a 10% next-booking discount. Totals, times, and stock all check out."
          }
        ];

        var heading = document.getElementById("audit-case-heading");
        var caseNote = document.getElementById("audit-case-note");
        var counter = document.getElementById("audit-counter");
        var recordsEl = document.getElementById("audit-records");
        var taskEl = document.getElementById("audit-task");
        var outcomeEl = document.getElementById("audit-outcome");
        var rubricEl = document.getElementById("audit-rubric");
        var rereadEl = document.getElementById("audit-reread");
        var form = document.getElementById("audit-form");
        var issuesEl = document.getElementById("audit-issue-options");
        var markCountEl = document.getElementById("audit-mark-count");
        var noteEl = document.getElementById("audit-note");
        var revealBtn = document.getElementById("audit-reveal-btn");
        var revealHint = document.getElementById("audit-reveal-hint");
        var reference = document.getElementById("audit-reference");
        var dotsEl = document.getElementById("audit-dots");
        var current = 0;

        issuesEl.innerHTML = auditIssueTypes.map(function (t) {
          return '<label><input type="checkbox" name="audit-issue" value="' + t.id +
            '" aria-label="Issue found: ' + t.label + '" /><span class="opt">' +
            '<span class="tick" aria-hidden="true">\u2713</span><span><span class="big">' + t.label +
            '</span><span class="small">' + t.small + "</span></span></span></label>";
        }).join("");

        function tableHTML(group) {
          var head = group.cols.map(function (c, i) {
            return '<th scope="col"' + (group.numLast && i === group.cols.length - 1 ? ' class="num"' : "") + ">" + c + "</th>";
          }).join("");
          var body = group.rows.map(function (row) {
            var cells = Array.isArray(row) ? row : row.c;
            var tds = cells.map(function (cell, i) {
              var cls = [];
              if (group.idFirst && i === 0) cls.push("rec-id");
              if (group.main === i) cls.push("rec-main");
              if (group.numLast && i === cells.length - 1) cls.push("num");
              return '<td data-label="' + group.cols[i] + '"' +
                (cls.length ? ' class="' + cls.join(" ") + '"' : "") + ">" + cell + "</td>";
            }).join("");
            return "<tr" + (!Array.isArray(row) && row.total ? ' class="rec-total"' : "") + ">" + tds + "</tr>";
          }).join("");
          return '<div class="record-group"><p class="record-title">' + group.title + "</p>" +
            '<table class="record-table"><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table>" +
            (group.foot ? '<p class="record-foot">' + group.foot + "</p>" : "") + "</div>";
        }

        function rubricHTML(item) {
          return item.rubric.map(function (r, i) {
            return '<li><span class="rub-num">R' + (i + 1) + "</span><span>" + r + "</span></li>";
          }).join("");
        }

        function markedTypes() {
          var out = {};
          form.querySelectorAll('input[name="audit-issue"]:checked').forEach(function (input) {
            out[input.value] = true;
          });
          return out;
        }

        function selectedVerdict() {
          var checked = form.querySelector('input[name="audit-verdict"]:checked');
          return checked ? checked.value : null;
        }

        function words(text) {
          var t = text.trim();
          return t === "" ? 0 : t.split(/\s+/).length;
        }

        function updateCounter() {
          var w = words(noteEl.value);
          document.getElementById("audit-word-count").textContent = w;
          document.getElementById("audit-char-count").textContent = noteEl.value.length;
          document.getElementById("audit-count").classList.toggle("met", w >= 15);
          document.getElementById("audit-count-nudge").textContent = w >= 15
            ? "Long enough. Exact IDs and values beat length."
            : "Start with the blocking issue.";
        }

        function renderReference(item) {
          var marked = markedTypes();
          var planted = {};
          item.findings.forEach(function (f) { planted[f.type] = true; });
          var found = item.findings.filter(function (f) { return marked[f.type]; }).length;
          var missed = item.findings.length - found;
          var falseAlarms = Object.keys(marked).filter(function (t) { return !planted[t]; }).length;
          var verdict = selectedVerdict();
          var verdictRight = verdict === item.verdict;
          var verdictName = item.verdict === "approve" ? "Approve" : "Send back";

          var banner = document.getElementById("audit-banner");
          var perfect = verdictRight && missed === 0 && falseAlarms === 0;
          banner.className = "match-banner " + (perfect ? "matched" : "different");
          var issueText = item.findings.length === 0
            ? "This case has no planted issues" +
              (falseAlarms ? ", and you flagged " + falseAlarms + " check" + (falseAlarms === 1 ? "" : "s") + " that actually pass" + (falseAlarms === 1 ? "es" : "") : ", and you flagged none") + "."
            : "You found " + found + " of " + item.findings.length + " planted issues" +
              (falseAlarms ? ", with " + falseAlarms + " false " + (falseAlarms === 1 ? "alarm" : "alarms") : "") + ".";
          banner.innerHTML = (verdictRight
            ? "<b>Same verdict as the reference: " + verdictName + ".</b> "
            : "<b>Different verdict.</b> The reference call is " + verdictName.toLowerCase() + ". ") + issueText;

          document.getElementById("audit-stat-found").textContent =
            item.findings.length === 0 ? "None" : found + " / " + item.findings.length;
          document.getElementById("audit-stat-found-label").textContent =
            item.findings.length === 0 ? "Planted issues in this case" : "Planted issues you found";
          document.getElementById("audit-stat-missed").textContent = missed;
          document.getElementById("audit-stat-false").textContent = falseAlarms;
          document.getElementById("audit-ref-intro").textContent = item.intro;

          var wrap = document.getElementById("audit-findings-wrap");
          wrap.hidden = item.findings.length === 0;
          document.getElementById("audit-findings").innerHTML = item.findings.map(function (f) {
            var caught = !!marked[f.type];
            return '<li><span class="mark ' + (caught ? "good" : "bad") + '" aria-hidden="true">' +
              (caught ? "\u2713" : "\u2715") + "</span><span>" + f.html +
              (caught ? " <b>You caught this one.</b>" : " <b>You missed this one.</b>") + "</span></li>";
          }).join("");
          document.getElementById("audit-cleared").innerHTML = item.cleared.map(function (f) {
            var flagged = !!marked[f.type];
            return '<li><span class="mark ' + (flagged ? "bad" : "good") + '" aria-hidden="true">' +
              (flagged ? "\u2715" : "\u2713") + "</span><span>" + f.html +
              (flagged ? " <b>You flagged this one \u2014 it checks out.</b>" : "") + "</span></li>";
          }).join("");
          document.getElementById("audit-fairness").innerHTML = item.fairness;
          document.getElementById("audit-model-note").innerHTML =
            "<b>Model audit note:</b> \u201c" + item.modelNote + "\u201d";
        }

        function update() {
          var count = Object.keys(markedTypes()).length;
          markCountEl.innerHTML = "<b>" + count + "</b> issue " + (count === 1 ? "type" : "types") + " marked";
          var w = words(noteEl.value);
          var ready = selectedVerdict() !== null && w >= 15;
          revealBtn.disabled = !ready;
          if (ready) {
            revealHint.textContent = "Verdict chosen and audit note written \u2014 ready to reveal the reference audit.";
          } else {
            var missing = [];
            if (selectedVerdict() === null) missing.push("choose a verdict");
            if (w < 15) missing.push("write an audit note of at least 15 words (" + w + " of 15 words)");
            revealHint.textContent = "Before revealing: " + missing.join(" and ") +
              ". Marking no issues is a valid audit.";
          }
          revealHint.classList.toggle("ready", ready);
          if (!ready && !reference.hidden) {
            reference.hidden = true;
            revealBtn.setAttribute("aria-expanded", "false");
            revealBtn.textContent = "Reveal reference audit";
          }
          if (!reference.hidden) renderReference(auditCases[current]);
        }

        var dotButtons = auditCases.map(function (item, i) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("aria-label", "Go to audit case " + item.id);
          btn.addEventListener("click", function () { loadCase(i, true); });
          dotsEl.appendChild(btn);
          return btn;
        });

        function clearAudit() {
          form.querySelectorAll('input[name="audit-issue"]:checked, input[name="audit-verdict"]:checked')
            .forEach(function (input) { input.checked = false; });
          noteEl.value = "";
          reference.hidden = true;
          revealBtn.setAttribute("aria-expanded", "false");
          revealBtn.textContent = "Reveal reference audit";
          updateCounter();
          update();
        }

        function loadCase(index, scroll) {
          current = ((index % auditCases.length) + auditCases.length) % auditCases.length;
          var item = auditCases[current];
          heading.textContent = "Audit case " + item.id + " of " + auditCases.length;
          caseNote.textContent = "Synthetic \u00b7 equipment rental \u00b7 " + item.note;
          counter.innerHTML = "<b>" + item.id + "</b> / 00" + auditCases.length;
          var recordsHTML = item.groups.map(tableHTML).join("");
          recordsEl.innerHTML = recordsHTML;
          taskEl.innerHTML = "<p>" + item.task + "</p>";
          outcomeEl.textContent = item.outcome;
          rubricEl.innerHTML = rubricHTML(item);
          rereadEl.innerHTML =
            '<p class="turn-label"><span class="who">Records</span> open Mon\u2013Sat 08:00\u201317:00, closed Sunday</p>' + recordsHTML +
            '<p class="turn-label" style="margin-top:20px"><span class="who">Agent task</span></p><div class="reread-response"><p>' + item.task + "</p></div>" +
            '<p class="turn-label" style="margin-top:20px"><span class="who">Expected outcome</span></p><div class="reread-response"><p>' + item.outcome + "</p></div>" +
            '<p class="turn-label" style="margin-top:20px"><span class="who">Rubric</span></p><ol class="audit-rubric">' + rubricHTML(item) + "</ol>";
          dotButtons.forEach(function (btn, i) {
            if (i === current) btn.setAttribute("aria-current", "true");
            else btn.removeAttribute("aria-current");
          });
          var reread = document.getElementById("reread-04");
          if (reread) reread.open = false;
          clearAudit();
          if (scroll) {
            document.querySelector("#demo-04 .sample-nav").scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }

        form.addEventListener("change", update);
        noteEl.addEventListener("input", function () { updateCounter(); update(); });
        document.getElementById("audit-reset-btn").addEventListener("click", clearAudit);

        revealBtn.addEventListener("click", function () {
          if (revealBtn.disabled) return;
          var willShow = reference.hidden;
          if (willShow) renderReference(auditCases[current]);
          reference.hidden = !willShow;
          revealBtn.setAttribute("aria-expanded", willShow ? "true" : "false");
          revealBtn.textContent = willShow ? "Hide reference audit" : "Reveal reference audit";
          if (willShow) {
            if (window.markDemoCompleted) window.markDemoCompleted("demo-04");
            reference.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        });

        document.getElementById("prev-audit-btn").addEventListener("click", function () { loadCase(current - 1, true); });
        document.getElementById("next-audit-btn").addEventListener("click", function () { loadCase(current + 1, true); });
        document.getElementById("random-audit-btn").addEventListener("click", function () {
          var next = current;
          while (next === current) next = Math.floor(Math.random() * auditCases.length);
          loadCase(next, true);
        });

        loadCase(0, false);
      })();
;
(function () {
        /* sticky demo nav: highlight the demo currently in view */
        var links = {};
        document.querySelectorAll("[data-demo-link]").forEach(function (a) {
          links[a.getAttribute("data-demo-link")] = a;
        });
        function setActive(id) {
          Object.keys(links).forEach(function (key) {
            var on = key === id;
            links[key].classList.toggle("active", on);
            if (on) links[key].setAttribute("aria-current", "true");
            else links[key].removeAttribute("aria-current");
          });
        }
        if ("IntersectionObserver" in window) {
          var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) setActive(entry.target.id);
            });
          }, { rootMargin: "-35% 0px -55% 0px" });
          ["demo-01", "demo-02", "demo-03", "demo-04"].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) navObserver.observe(el);
          });

          /* mobile score-bar: only while the rubric itself is on screen */
          var scoreBar = document.getElementById("score-bar");
          var rubric = document.getElementById("rubric-card");
          if (scoreBar && rubric) {
            var barObserver = new IntersectionObserver(function (entries) {
              entries.forEach(function (entry) {
                scoreBar.classList.toggle("sb-visible", entry.isIntersecting);
              });
            }, { rootMargin: "-15% 0px -15% 0px" });
            barObserver.observe(rubric);
          }
        }

        /* progress: in-page state only, one check per completed demo */
        var completed = {};
        var progressEl = document.getElementById("demo-progress");
        var progressCountEl = document.getElementById("demo-progress-count");
        window.markDemoCompleted = function (id) {
          if (completed[id]) return;
          completed[id] = true;
          var count = Object.keys(completed).length;
          if (progressCountEl) progressCountEl.textContent = count;
          if (progressEl) progressEl.classList.toggle("all-done", count === 4);
          var seg = document.querySelector('[data-seg="' + id + '"]');
          if (seg) seg.classList.add("done");
          var link = links[id];
          if (link) {
            link.classList.add("completed");
            var label = link.querySelector(".dn-long");
            if (label) link.setAttribute("aria-label", label.textContent + " (completed)");
          }
        };

        /* deep links: land below the sticky nav, including on first load */
        function jumpToHash() {
          var id = window.location.hash.replace("#", "");
          if (["demo-01", "demo-02", "demo-03", "demo-04"].indexOf(id) === -1) return;
          var el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
        }
        if (window.location.hash) {
          window.requestAnimationFrame(jumpToHash);
          window.addEventListener("load", function () { setTimeout(jumpToHash, 60); });
        }

        /* back-to-top appears once the visitor has scrolled a screenful */
        var toTop = document.getElementById("to-top");
        function onScroll() {
          toTop.classList.toggle("show", window.scrollY > 700);
        }
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      })();
;
(function () {
        var toggle = document.getElementById("theme-toggle");
        var meta = document.getElementById("theme-color");
        function storedTheme() {
          try { return window.localStorage.getItem("nalarlab-theme"); } catch (e) { return null; }
        }
        function cookieTheme() {
          try {
            var cookies = document.cookie ? document.cookie.split(";") : [];
            for (var i = 0; i < cookies.length; i++) {
              var cookie = cookies[i].trim();
              if (cookie.indexOf("nalarlab-theme=") === 0) {
                return cookie.substring("nalarlab-theme=".length);
              }
            }
          } catch (e) {}
          return null;
        }
        function hasExplicitTheme() {
          var cookie = cookieTheme();
          var stored = storedTheme();
          return cookie === "light" || cookie === "dark" || stored === "light" || stored === "dark";
        }
        function apply(theme, save) {
          document.documentElement.setAttribute("data-theme", theme);
          if (meta) meta.setAttribute("content", theme === "light" ? "#ffffff" : "#14181d");
          if (toggle) {
            var light = theme === "light";
            toggle.setAttribute("aria-pressed", light ? "true" : "false");
            var label = light ? "Switch to dark theme" : "Switch to light theme";
            toggle.setAttribute("aria-label", label);
            toggle.setAttribute("title", label);
          }
          if (save) {
            try { window.localStorage.setItem("nalarlab-theme", theme); } catch (e) {}
            try {
              document.cookie = "nalarlab-theme=" + theme + "; domain=.nalarlab.loc.cc; path=/; max-age=31536000; SameSite=Lax; Secure";
            } catch (e) {}
          }
        }
        apply(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark", false);
        if (toggle) {
          toggle.addEventListener("click", function () {
            var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
            apply(next, true);
          });
        }
        if (window.matchMedia) {
          var mq = window.matchMedia("(prefers-color-scheme: light)");
          var onChange = function (e) {
            if (!hasExplicitTheme()) apply(e.matches ? "light" : "dark", false);
          };
          if (mq.addEventListener) mq.addEventListener("change", onChange);
          else if (mq.addListener) mq.addListener(onChange);
        }
      })();
