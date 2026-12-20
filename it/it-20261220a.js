
(function () {
  "use strict";
  var PRIORITIES = [
    { code: "P1", name: "Critical", desc: "Widespread outage or active incident — work stopped" },
    { code: "P2", name: "High", desc: "Major impact or a hard, near deadline" },
    { code: "P3", name: "Medium", desc: "Degraded service, limited scope, workaround exists" },
    { code: "P4", name: "Low", desc: "Minor inconvenience, no deadline, easy workaround" }
  ];
  var CATEGORIES = ["Network", "Account & Access", "Hardware", "Security", "Software"];
  var TICKETS = [
    {
      subject: "No internet on the whole 3rd floor",
      requester: "Office Manager", channel: "Phone", reported: "Today, 09:12",
      message: "Nobody on the 3rd floor can get online. Wi-Fi shows connected but nothing loads, and the wired PCs are offline too. We have client calls starting in half an hour and about 40 staff just sitting here waiting.",
      clues: ["Scope: an entire floor, roughly 40 staff — not one device", "Both Wi-Fi and wired connections are down", "Client calls start in 30 minutes; work has effectively stopped", "It started suddenly this morning, all at once"],
      actions: [
        "Ask one user to restart their laptop and run a speed test, then close the ticket if that one machine comes back online",
        "Reset the Office Manager's password, ask her to log in again, and check whether her account can reach the shared drives",
        "Check the core switch and ISP link, escalate to the network team at once, and send a status update to the whole floor",
        "Book a technician visit for sometime next week and ask the floor to work from home until the visit can be arranged"
      ],
      answer: { priority: "P1", category: "Network", action: 2 },
      why: "Impact is as high as it gets for a single site: a whole floor cannot work at all, on both wired and wireless, which points to shared infrastructure rather than individual devices. Urgency is also high — client calls are 30 minutes away. Widespread + work stopped + imminent deadline is the textbook P1. The first move is not fixing one laptop; it is confirming the scope, checking the shared network path, and getting the right team and a status update moving in parallel.",
      escalation: "Escalate straight to network / infrastructure support and notify management. Post updates to affected staff every 30 minutes until service is restored, even if the update is only \u201Cstill investigating.\u201D"
    },
    {
      subject: "Locked out of my account — client meeting in 20 minutes",
      requester: "Sales Executive", channel: "Live chat", reported: "Today, 13:40",
      message: "I forgot my password and now it says my account is locked after too many tries. I have a client meeting in 20 minutes and my presentation is in my account. Can someone just reset it quickly?",
      clues: ["Scope: one user, one account", "Hard deadline: client meeting in 20 minutes", "Account is locked after repeated failed attempts", "The presentation he needs lives behind that login"],
      actions: [
        "Tell him to borrow a colleague's login for the meeting, present from that account, and sort his own account out later today",
        "Verify his identity per policy, unlock and reset the account through the approved process, then confirm he can log in",
        "Ask him to raise a ticket through the portal, wait for the queue to clear, and reschedule the client meeting to tomorrow",
        "Reinstall Windows on his laptop to clear the lockout, then set up his profile and applications again from scratch"
      ],
      answer: { priority: "P2", category: "Account & Access", action: 1 },
      why: "Impact is small — one person — but urgency is high because of the 20-minute client deadline, and that combination lands at P2, not P1 (nothing is down for anyone else) and not P3 (waiting would miss the meeting). The fix itself is quick, but identity verification is not optional: a lockout after failed attempts is exactly when you must confirm the requester is who they claim to be. Sharing a colleague's credentials is never an acceptable shortcut.",
      escalation: "If identity verification fails or MFA is also blocking him, escalate to the identity / access team immediately rather than bypassing checks. Note the lockout in the ticket in case it repeats."
    },
    {
      subject: "Printer on floor 2 keeps jamming",
      requester: "Admin Staff", channel: "Email", reported: "Today, 10:05",
      message: "The shared printer near the pantry on floor 2 has a paper jam and shows an error on Tray 2. We cleared it once but it jammed again. The printer on floor 1 still works, so we are using that for now. Nothing urgent to print today.",
      clues: ["Scope: one shared printer on one floor", "Workaround available: the floor 1 printer works", "No urgent print deadline today", "The jam came back after being cleared once"],
      actions: [
        "Escalate as a P1 network outage, alert the whole office by email, and ask everyone to stop printing until further notice",
        "Reset the requester's password, ask her to log in again, and check whether she can send a test page to the printer",
        "Ignore it for now, leave the error on the display, and assume someone else will probably fix it eventually this week",
        "Guide the user through the safe jam-clearing steps for Tray 2, check for torn paper, then run a test print"
      ],
      answer: { priority: "P4", category: "Hardware", action: 3 },
      why: "A shared device is down, which sounds serious, but the clues lower both dials: impact is softened by a working printer one floor away, and urgency is low because nothing urgent needs printing today. Minor inconvenience + easy workaround + no deadline is P4. It is a physical device fault, so Hardware — and the sensible first action is the guided jam-clear and test print before sending anyone out. The repeat jam is worth noting in case it becomes a pattern.",
      escalation: "If the jam returns after a proper clear, or the error points to a worn roller or sensor, log it for a technician / vendor visit. No management escalation needed at this priority."
    },
    {
      subject: "Suspicious email asking me to verify my password",
      requester: "Finance Staff", channel: "Email report", reported: "Today, 08:47",
      message: "I got an email saying an invoice is overdue and I must click a link to verify my Microsoft password today or my account will be closed. The sender address looks slightly misspelled. I have not clicked anything, but my teammates may have received the same email.",
      clues: ["Classic phishing signs: urgency, threat of account closure, password request", "Sender domain is slightly misspelled", "The reporter has not clicked — no confirmed compromise yet", "Teammates may have received the same email; finance is a high-value target"],
      actions: [
        "Thank her, tell her not to click, preserve the email and headers, and alert security to purge copies from all mailboxes",
        "Click the link yourself on your work PC to check whether the page looks legitimate, then decide if it needs reporting",
        "Reply to the sender from your own mailbox asking them to confirm the invoice, the amount, and the bank details on file",
        "Tell her to delete it from her inbox and not worry about it, since she did not click and nothing can happen now"
      ],
      answer: { priority: "P2", category: "Security", action: 0 },
      why: "Only one report so far and no click, so this is not yet a confirmed incident — that keeps it below P1. But potential impact is organisation-wide: one colleague entering credentials could hand an attacker a finance mailbox, and every minute the email sits in inboxes is a chance someone clicks. High potential impact + time-sensitive containment is P2, and the category is Security, not Software or Account. Deleting one copy does nothing about the copies in everyone else's inbox, which is why the first action is preserve, report, and purge.",
      escalation: "Escalate to the security team immediately. If anyone did click or enter credentials, treat it as P1: reset that password, revoke sessions, and check mailbox rules and sign-in logs."
    },
    {
      subject: "Laptop very slow since yesterday's update",
      requester: "Marketing Staff", channel: "Support portal", reported: "Today, 11:20",
      message: "Since the update yesterday my laptop takes minutes to open anything. Email and documents eventually load, so I can still work, just slowly. I already restarted it twice. I have a campaign deadline on Friday.",
      clues: ["Scope: one laptop, one user", "Work is degraded but still possible — apps load, just slowly", "Symptoms started right after a software update", "Deadline is Friday, not today; a restart did not help"],
      actions: [
        "Replace the laptop immediately with a spare from stock, without checking the update, disk, or startup load on this one",
        "Format the drive and reinstall everything from scratch, including her applications, settings, and files, this afternoon",
        "Check resource usage, disk health, and what the update changed, then agree a fix or rollback plan with the user",
        "Tell her to buy more RAM with her own card, expense it later, and book time to fit the new memory next week"
      ],
      answer: { priority: "P3", category: "Software", action: 2 },
      why: "One user is affected and she can still work, so impact is limited; the Friday deadline adds some urgency but not same-day pressure. Degraded service with a few days of runway is P3. Because the slowdown began with an update and a restart changed nothing, start with Software: check what is consuming CPU, memory, and disk, review the update, and look at disk health before jumping to a rebuild or new hardware. Replacing or formatting first destroys the evidence of what actually went wrong.",
      escalation: "If diagnostics show a failing disk, or other staff report the same slowdown after the update, escalate to the endpoint team — a bad patch affecting many laptops would raise the priority."
    }
  ];

  var state = { index: 0, priority: null, category: null, action: null, revealed: false, done: {} };
  var els = {};
  ["ticketId","metaRequester","metaChannel","metaReported","ticketSubject","ticketMessage","ticketClues","priorityChoices","categoryChoices","actionChoices","revealBtn","revealHint","reference","scoreBadge","refRows","whyText","escalationText","progressText","segments","continueBtn"].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  function pad(n) { return (n < 10 ? "00" : "0") + n; }

  function makeChoice(labelHtml, ariaLabel, selected, onPick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", selected ? "true" : "false");
    btn.setAttribute("aria-label", ariaLabel);
    btn.disabled = state.revealed;
    var mark = document.createElement("span");
    mark.className = "mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✓";
    var text = document.createElement("span");
    text.innerHTML = labelHtml;
    btn.appendChild(mark);
    btn.appendChild(text);
    btn.addEventListener("click", onPick);
    return btn;
  }

  function renderChoices() {
    var ticket = TICKETS[state.index];
    els.priorityChoices.innerHTML = "";
    PRIORITIES.forEach(function (p) {
      var html = '<span class="prio-code">' + p.code + "</span> " + p.name + "<small>" + p.desc + "</small>";
      els.priorityChoices.appendChild(makeChoice(html, "Priority " + p.code + " " + p.name,
        state.priority === p.code,
        function () { state.priority = p.code; renderChoices(); updateReveal(); }));
    });
    els.categoryChoices.innerHTML = "";
    CATEGORIES.forEach(function (c) {
      els.categoryChoices.appendChild(makeChoice(c, "Category " + c,
        state.category === c,
        function () { state.category = c; renderChoices(); updateReveal(); }));
    });
    els.actionChoices.innerHTML = "";
    ticket.actions.forEach(function (a, i) {
      els.actionChoices.appendChild(makeChoice(a, "First action option " + (i + 1) + ": " + a,
        state.action === i,
        function () { state.action = i; renderChoices(); updateReveal(); }));
    });
  }

  function missing() {
    var m = [];
    if (!state.priority) m.push("priority");
    if (!state.category) m.push("category");
    if (state.action === null) m.push("first action");
    return m;
  }

  function updateReveal() {
    if (state.revealed) {
      els.revealBtn.disabled = true;
      els.revealBtn.textContent = "Reference revealed";
      els.revealHint.textContent = "Choices are locked for this ticket. Use Next or Random for another one.";
      els.revealHint.className = "hint";
      return;
    }
    els.revealBtn.textContent = "Reveal reference triage";
    var m = missing();
    els.revealBtn.disabled = m.length > 0;
    if (m.length === 0) {
      els.revealHint.textContent = "All three choices made — ready to compare with the reference.";
      els.revealHint.className = "hint ready";
    } else {
      els.revealHint.textContent = "Still needed: " + m.join(", ") + ".";
      els.revealHint.className = "hint";
    }
  }

  function renderProgress() {
    var doneCount = Object.keys(state.done).length;
    els.progressText.textContent = doneCount + " of " + TICKETS.length + " tickets triaged";
    els.segments.innerHTML = "";
    TICKETS.forEach(function (_, i) {
      var seg = document.createElement("span");
      seg.className = "segment" + (state.done[i] ? " done" : "") +
        (i === state.index && !state.done[i] ? " current" : "");
      els.segments.appendChild(seg);
    });
  }

  function renderTicket() {
    var ticket = TICKETS[state.index];
    els.ticketId.innerHTML = "Ticket " + pad(state.index + 1) + " <span>of " + TICKETS.length + "</span>";
    els.metaRequester.textContent = ticket.requester;
    els.metaChannel.textContent = ticket.channel;
    els.metaReported.textContent = ticket.reported;
    els.ticketSubject.textContent = ticket.subject;
    els.ticketMessage.textContent = ticket.message;
    els.ticketClues.innerHTML = "";
    ticket.clues.forEach(function (clue) {
      var li = document.createElement("li");
      li.textContent = clue;
      els.ticketClues.appendChild(li);
    });
    els.reference.hidden = true;
    els.continueBtn.textContent = state.index === TICKETS.length - 1 ? "Back to Ticket 001 ↺" : "Next ticket →";
    renderChoices();
    updateReveal();
    renderProgress();
  }

  function goTo(index) {
    state.index = (index + TICKETS.length) % TICKETS.length;
    state.priority = null;
    state.category = null;
    state.action = null;
    state.revealed = false;
    renderTicket();
  }

  function priorityLabel(code) {
    for (var i = 0; i < PRIORITIES.length; i++) {
      if (PRIORITIES[i].code === code) return code + " " + PRIORITIES[i].name;
    }
    return code;
  }

  function refRow(label, referenceValue, yourValue, matched) {
    var row = document.createElement("div");
    row.className = "ref-row";
    var lab = document.createElement("span");
    lab.className = "rlabel";
    lab.textContent = label;
    var val = document.createElement("span");
    val.className = "rvalue";
    val.textContent = referenceValue;
    var yours = document.createElement("span");
    yours.className = "ryours";
    yours.textContent = "Your call: " + yourValue;
    val.appendChild(yours);
    var verdict = document.createElement("span");
    verdict.className = "verdict " + (matched ? "match" : "miss");
    verdict.textContent = matched ? "✓ Match" : "Different";
    row.appendChild(lab);
    row.appendChild(val);
    row.appendChild(verdict);
    return row;
  }

  function reveal() {
    if (missing().length > 0 || state.revealed) return;
    var ticket = TICKETS[state.index];
    var ans = ticket.answer;
    var pMatch = state.priority === ans.priority;
    var cMatch = state.category === ans.category;
    var aMatch = state.action === ans.action;
    var score = (pMatch ? 1 : 0) + (cMatch ? 1 : 0) + (aMatch ? 1 : 0);
    state.revealed = true;
    state.done[state.index] = true;
    els.scoreBadge.textContent = "Score " + score + "/3";
    els.refRows.innerHTML = "";
    els.refRows.appendChild(refRow("Priority", priorityLabel(ans.priority), priorityLabel(state.priority), pMatch));
    els.refRows.appendChild(refRow("Category", ans.category, state.category, cMatch));
    els.refRows.appendChild(refRow("First action", ticket.actions[ans.action], ticket.actions[state.action], aMatch));
    els.whyText.textContent = ticket.why;
    els.escalationText.textContent = ticket.escalation;
    els.reference.hidden = false;
    renderChoices();
    updateReveal();
    renderProgress();
    els.reference.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  document.getElementById("prevBtn").addEventListener("click", function () { goTo(state.index - 1); });
  document.getElementById("nextBtn").addEventListener("click", function () { goTo(state.index + 1); });
  document.getElementById("randomBtn").addEventListener("click", function () {
    if (TICKETS.length < 2) return;
    var next = state.index;
    while (next === state.index) next = Math.floor(Math.random() * TICKETS.length);
    goTo(next);
  });
  els.continueBtn.addEventListener("click", function () {
    goTo(state.index + 1);
    document.getElementById("demo-01").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.revealBtn.addEventListener("click", reveal);

  renderTicket();
})();

;

(function () {
  "use strict";
  var CASES = [
    {
      subject: "PC won't power on at all",
      report: "It was fine yesterday. This morning I pressed the power button and nothing happened — no lights, no fans, no beeps. The monitor's standby light is on.",
      symptoms: ["No lights, fans, or sounds when the power button is pressed", "Monitor has power (standby light on)", "Worked normally the day before; nothing was moved or opened"],
      steps: [
        { t: "Open the power supply casing and inspect the capacitors inside", ok: false, why: "A PSU can hold a dangerous charge long after unplugging. It is never opened outside a specialist bench — a suspect PSU is swapped, not serviced." },
        { t: "Test the wall outlet or power strip with a known-good device, and check the strip's switch", ok: true, order: 1, why: "Cheapest check first: confirm power is actually reaching the PC before suspecting any component." },
        { t: "Replace the motherboard straight away", ok: false, why: "The most expensive guess on the list, made with zero evidence. A dead outlet, cable, or PSU produces exactly the same symptom." },
        { t: "Check the power cable is seated at both ends and the PSU switch on the back is set to on", ok: true, order: 2, why: "A half-seated cable or a flipped PSU switch is a classic cause of a completely dead PC — and free to check." },
        { t: "Unplug the PC, then reseat the internal power connectors (24-pin and CPU 8-pin)", ok: true, order: 4, why: "Only after external power is confirmed. A loose main connector can stop the board from starting at all; reseating is done unplugged." },
        { t: "Disconnect all peripherals and try powering on with only the essentials attached", ok: true, order: 3, why: "A faulty USB device or hub can hold a PC down. Stripping to essentials isolates whether something attached is the blocker." }
      ]
    },
    {
      subject: "No internet on one office PC",
      report: "My PC says no internet, but everyone around me is online. The network cable is plugged in and I already restarted once.",
      symptoms: ["Only this PC is affected — colleagues on the same network are fine", "Wired connection; cable appears plugged in", "A restart did not help"],
      steps: [
        { t: "Reset the office router to factory settings", ok: false, why: "Everyone else is online, so the router is working. A factory reset would take the whole office down and wipe its configuration to fix one PC." },
        { t: "Check the cable is seated, look for link lights, and try a known-good cable or wall port", ok: true, order: 1, why: "Physical layer first: a damaged cable or dead port is the most common single-PC cause and the quickest to rule out." },
        { t: "Disable the antivirus and firewall permanently so nothing blocks the connection", ok: false, why: "Leaves the PC unprotected and almost never the cause. If security software is suspected, it is tested briefly and re-enabled — never switched off for good." },
        { t: "Run ipconfig and check whether the PC has a valid IP address (not a 169.254.x.x address)", ok: true, order: 2, why: "A 169.254 address means the PC never got a lease from DHCP, which immediately narrows the fault to addressing rather than the internet itself." },
        { t: "Ping the gateway, then a public IP, then a hostname to see where connectivity breaks", ok: true, order: 3, why: "Each ping tests one more layer — local network, internet, then DNS — so you fix the layer that actually fails." },
        { t: "Renew the DHCP lease (ipconfig /release and /renew) or restart the network adapter", ok: true, order: 4, why: "Once the physical link and addressing are understood, forcing a fresh lease clears the most common remaining software cause." }
      ]
    },
    {
      subject: "Blue screen after a Windows update",
      report: "Since last night's update my PC blue-screens a few minutes after I log in. Sometimes I get to the desktop, sometimes not. I have work files on it I cannot lose.",
      symptoms: ["Blue screens began right after a Windows update", "PC sometimes reaches the desktop before crashing", "Important files on the drive are not backed up"],
      steps: [
        { t: "Format the drive and reinstall Windows immediately", ok: false, why: "Destroys the user's un-backed-up files and the crash evidence, to fix a problem that is usually one bad update or driver." },
        { t: "Note the stop code on the blue screen and check Reliability History / Event Viewer", ok: true, order: 1, why: "The stop code and error history often name the failing driver or update directly — diagnose before changing anything." },
        { t: "Turn Windows Update off permanently so it can never happen again", ok: false, why: "Trades one bad update for every future security hole. Updates are paused or a single update is removed — not disabled forever." },
        { t: "Back up the important files while the PC still reaches the desktop", ok: true, order: 2, why: "The machine is unstable and the files are irreplaceable, so securing them comes before any repair that could make things worse." },
        { t: "Boot into Safe Mode and uninstall the recent update or driver", ok: true, order: 3, why: "Safe Mode loads minimal drivers, so it usually stays up long enough to remove the change that started the crashes." },
        { t: "If crashes continue, run system file checks (SFC / DISM) and a memory diagnostic", ok: true, order: 4, why: "With the update ruled out, corrupted system files or faulty RAM are the next likely causes — checked with built-in tools before replacing parts." }
      ]
    },
    {
      subject: "PC overheats and shuts down while gaming",
      report: "Desktop work is fine, but after about 15 minutes of gaming the fans get very loud and the PC just switches off. It turns back on straight away.",
      symptoms: ["Shutdowns only under gaming load, after roughly 15 minutes", "Fans run very loud before it cuts out", "Normal desktop use is stable; PC restarts immediately"],
      steps: [
        { t: "Monitor CPU and GPU temperatures under load to confirm it is really overheating", ok: true, order: 1, why: "Measure before fixing: the temperatures tell you which component is cooking and whether heat is even the cause." },
        { t: "Disable the thermal shutdown protection in the BIOS so it stops cutting out", ok: false, why: "That protection is the only thing stopping the hardware from cooking itself. Removing it turns a cooling problem into a dead CPU or GPU." },
        { t: "Clean dust from fans, filters, and heatsinks, and check the case has room to breathe", ok: true, order: 2, why: "Dust-choked airflow is the most common cause of gradual overheating, and cleaning it costs nothing." },
        { t: "Replace the CPU immediately", ok: false, why: "An expensive part swapped on a guess. Dust, a dead fan, or dried thermal paste produce the identical symptom." },
        { t: "Check every fan actually spins and the CPU cooler is seated firmly", ok: true, order: 3, why: "A stopped fan or a cooler that has worked loose will overheat under load no matter how clean the case is." },
        { t: "If temperatures stay high, reseat the cooler with fresh thermal paste", ok: true, order: 4, why: "Paste dries out over years and stops transferring heat. Worth doing once cleaning and fans are ruled out — not before." }
      ]
    },
    {
      subject: "Monitor shows 'No Signal'",
      report: "The PC lights up and the fans spin, but the monitor just says No Signal. It worked yesterday — I only moved the desk a little.",
      symptoms: ["PC appears to power on: lights and fans running", "Monitor displays 'No Signal'", "Desk was moved shortly before the problem started"],
      steps: [
        { t: "Check the monitor is powered on and set to the correct input (HDMI / DisplayPort)", ok: true, order: 1, why: "A monitor left on the wrong input shows exactly this message, and it takes five seconds to check." },
        { t: "Buy a new monitor", ok: false, why: "Spending money before a single check. After a desk move, a loosened cable is far more likely than a dead monitor." },
        { t: "Reseat the display cable at both ends, then try a known-good cable or a different port", ok: true, order: 2, why: "Moving a desk strains and half-unseats cables. Reseating, then swapping, rules out the most likely culprit for free." },
        { t: "Flash the motherboard BIOS to the latest version", ok: false, why: "Risky even with a working display, and blind-flashing with no signal can brick the board. Nothing here points at the BIOS." },
        { t: "Test the monitor on another device, or the PC on another display, to isolate which side is at fault", ok: true, order: 3, why: "One swap splits the problem in half: you learn whether to keep digging in the PC or in the monitor." },
        { t: "With the PC unplugged, reseat the graphics card and RAM", ok: true, order: 4, why: "A card or memory stick jarred loose in the move can stop the PC posting a picture. Done last, unplugged, once cables and isolation point inside the case." }
      ]
    }
  ];

  var state = { index: 0, ticked: {}, revealed: false, done: {} };
  var els = {};
  ["d2CaseId","d2Subject","d2Report","d2Symptoms","d2Steps","d2CheckBtn","d2Hint","d2Reference","d2ScoreBadge","d2ScoreNote","d2Sequence","d2ProgressText","d2Segments","d2ContinueBtn"].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  function pad(n) { return (n < 10 ? "00" : "0") + n; }
  function tickedCount() { return Object.keys(state.ticked).length; }

  function renderSteps() {
    var item = CASES[state.index];
    els.d2Steps.innerHTML = "";
    item.steps.forEach(function (step, i) {
      var label = document.createElement("label");
      label.className = "step-option" + (state.ticked[i] ? " checked" : "");
      label.id = "d2Step-" + i;
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!state.ticked[i];
      box.disabled = state.revealed;
      box.setAttribute("aria-label", step.t);
      var text = document.createElement("span");
      text.className = "step-text";
      text.textContent = step.t;
      var feedback = document.createElement("span");
      feedback.className = "step-feedback";
      feedback.id = "d2Feedback-" + i;
      text.appendChild(feedback);
      label.appendChild(box);
      label.appendChild(text);
      box.addEventListener("change", function () {
        if (box.checked) state.ticked[i] = true; else delete state.ticked[i];
        label.classList.toggle("checked", box.checked);
        updateCheck();
      });
      els.d2Steps.appendChild(label);
    });
  }

  function updateCheck() {
    if (state.revealed) {
      els.d2CheckBtn.disabled = true;
      els.d2CheckBtn.textContent = "Checklist checked";
      els.d2Hint.textContent = "Checklist locked for this case. Use Next or Random for another one.";
      els.d2Hint.className = "hint";
      return;
    }
    els.d2CheckBtn.textContent = "Check my checklist";
    var n = tickedCount();
    els.d2CheckBtn.disabled = n < 2;
    if (n === 0) {
      els.d2Hint.textContent = "Tick at least two steps to check your checklist.";
      els.d2Hint.className = "hint";
    } else if (n === 1) {
      els.d2Hint.textContent = "One more step needed — tick at least two.";
      els.d2Hint.className = "hint";
    } else {
      els.d2Hint.textContent = n + " steps ticked — ready to check.";
      els.d2Hint.className = "hint ready";
    }
  }

  function renderProgress() {
    var doneCount = Object.keys(state.done).length;
    els.d2ProgressText.textContent = doneCount + " of " + CASES.length + " cases checked";
    els.d2Segments.innerHTML = "";
    CASES.forEach(function (_, i) {
      var seg = document.createElement("span");
      seg.className = "segment" + (state.done[i] ? " done" : "") +
        (i === state.index && !state.done[i] ? " current" : "");
      els.d2Segments.appendChild(seg);
    });
  }

  function renderCase() {
    var item = CASES[state.index];
    els.d2CaseId.innerHTML = "Case " + pad(state.index + 1) + " <span>of " + CASES.length + "</span>";
    els.d2Subject.textContent = item.subject;
    els.d2Report.textContent = item.report;
    els.d2Symptoms.innerHTML = "";
    item.symptoms.forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = s;
      els.d2Symptoms.appendChild(li);
    });
    els.d2Reference.hidden = true;
    els.d2ContinueBtn.textContent = state.index === CASES.length - 1 ? "Back to Case 001 ↺" : "Next case →";
    renderSteps();
    updateCheck();
    renderProgress();
  }

  function goTo(index) {
    state.index = (index + CASES.length) % CASES.length;
    state.ticked = {};
    state.revealed = false;
    renderCase();
  }

  function check() {
    if (tickedCount() < 2 || state.revealed) return;
    var item = CASES[state.index];
    var correctTotal = 0, wrongTotal = 0, correctPicked = 0, wrongPicked = 0;
    item.steps.forEach(function (step, i) {
      var picked = !!state.ticked[i];
      var label = document.getElementById("d2Step-" + i);
      var feedback = document.getElementById("d2Feedback-" + i);
      label.classList.add("locked");
      label.querySelector("input").disabled = true;
      if (step.ok) {
        correctTotal++;
        if (picked) {
          correctPicked++;
          label.classList.add("is-correct");
          feedback.textContent = "✓ Sound step — " + step.why;
        } else {
          label.classList.add("is-missed");
          feedback.textContent = "Missed — " + step.why;
        }
      } else {
        wrongTotal++;
        if (picked) {
          wrongPicked++;
          label.classList.add("is-wrong");
          feedback.textContent = "✕ Avoid — " + step.why;
        }
      }
    });
    var score = Math.max(0, correctPicked - wrongPicked);
    state.revealed = true;
    state.done[state.index] = true;
    els.d2ScoreBadge.textContent = "Score " + score + "/" + correctTotal;
    els.d2ScoreNote.textContent = "You picked " + correctPicked + " of " + correctTotal +
      " sound steps and avoided " + (wrongTotal - wrongPicked) + " of " + wrongTotal +
      " unsafe or premature ones. Each wrong pick cancels out a sound one in the score.";
    var sequence = item.steps.filter(function (s) { return s.ok; })
      .sort(function (a, b) { return a.order - b.order; });
    els.d2Sequence.innerHTML = "";
    sequence.forEach(function (step) {
      var li = document.createElement("li");
      var body = document.createElement("span");
      body.textContent = step.t;
      var why = document.createElement("span");
      why.className = "seq-why";
      why.textContent = step.why;
      body.appendChild(why);
      li.appendChild(body);
      els.d2Sequence.appendChild(li);
    });
    els.d2Reference.hidden = false;
    updateCheck();
    renderProgress();
    els.d2Reference.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  document.getElementById("d2PrevBtn").addEventListener("click", function () { goTo(state.index - 1); });
  document.getElementById("d2NextBtn").addEventListener("click", function () { goTo(state.index + 1); });
  document.getElementById("d2RandomBtn").addEventListener("click", function () {
    if (CASES.length < 2) return;
    var next = state.index;
    while (next === state.index) next = Math.floor(Math.random() * CASES.length);
    goTo(next);
  });
  els.d2ContinueBtn.addEventListener("click", function () {
    goTo(state.index + 1);
    document.getElementById("demo-02").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.d2CheckBtn.addEventListener("click", check);

  renderCase();
})();

;

(function () {
  "use strict";
  var search = document.getElementById("kbSearch");
  var count = document.getElementById("kbCount");
  var empty = document.getElementById("kbEmpty");
  var clearBtn = document.getElementById("kbClear");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".kb-chip"));
  var articles = Array.prototype.slice.call(document.querySelectorAll(".kb-article"));
  var readMoreBtn = document.getElementById("kbReadMore");
  var activeCategory = "All";
  var expanded = false;
  var INITIAL_COUNT = 6;

  function applyFilter() {
    var query = search.value.trim().toLowerCase();
    var terms = query ? query.split(/\s+/) : [];
    var filtering = terms.length > 0 || activeCategory !== "All";
    var matched = 0;
    var visible = 0;
    articles.forEach(function (article, index) {
      var category = article.getAttribute("data-category") || "";
      var haystack = ((article.getAttribute("data-search") || "") + " " +
        category + " " + article.textContent).toLowerCase();
      var matchesCategory = activeCategory === "All" || category === activeCategory;
      var matchesQuery = terms.every(function (term) {
        return haystack.indexOf(term) !== -1;
      });
      var matches = matchesCategory && matchesQuery;
      if (matches) matched += 1;
      var show = matches && (filtering || expanded || index < INITIAL_COUNT);
      article.hidden = !show;
      if (show) visible += 1;
    });
    count.textContent = visible + " of " + articles.length +
      (visible === 1 ? " article" : " articles") +
      (activeCategory !== "All" ? " in " + activeCategory : "") +
      (query ? " matching \u201C" + search.value.trim() + "\u201D" : "");
    empty.hidden = matched !== 0;
    if (readMoreBtn) {
      if (filtering || matched <= INITIAL_COUNT) {
        readMoreBtn.hidden = true;
      } else {
        readMoreBtn.hidden = false;
        readMoreBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
        readMoreBtn.textContent = expanded
          ? "Show fewer"
          : "Read more (" + (matched - INITIAL_COUNT) + " more articles)";
      }
    }
  }

  if (readMoreBtn) {
    readMoreBtn.addEventListener("click", function () {
      expanded = !expanded;
      applyFilter();
      if (!expanded) {
        count.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  search.addEventListener("input", applyFilter);
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeCategory = chip.getAttribute("data-category") || "All";
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      applyFilter();
    });
  });
  clearBtn.addEventListener("click", function () {
    search.value = "";
    activeCategory = "All";
    chips.forEach(function (c) {
      c.setAttribute("aria-pressed",
        (c.getAttribute("data-category") || "All") === "All" ? "true" : "false");
    });
    applyFilter();
    search.focus();
  });

  applyFilter();
})();

;

(function () {
  "use strict";
  var done = { "demo-01": false, "demo-02": false, "demo-03": false };
  var links = Array.prototype.slice.call(document.querySelectorAll(".sticky-nav a[data-nav]"));
  var progress = document.getElementById("demoProgress");
  var progressCount = document.getElementById("demoProgressCount");
  function markDone(id) {
    if (done[id]) return;
    done[id] = true;
    var n = Object.keys(done).filter(function (k) { return done[k]; }).length;
    if (progressCount) progressCount.textContent = n;
    if (progress) progress.classList.toggle("all-done", n === 3);
    var seg = document.querySelector('[data-seg="' + id + '"]');
    if (seg) seg.classList.add("done");
    links.forEach(function (a) {
      if (a.getAttribute("data-nav") === id) a.classList.add("done");
    });
  }
  var revealBtn = document.getElementById("revealBtn");
  if (revealBtn) revealBtn.addEventListener("click", function () { markDone("demo-01"); });
  var checkBtn = document.getElementById("d2CheckBtn");
  if (checkBtn) checkBtn.addEventListener("click", function () { markDone("demo-02"); });
  var kbSearch = document.getElementById("kbSearch");
  if (kbSearch) kbSearch.addEventListener("input", function () {
    if (kbSearch.value.trim()) markDone("demo-03");
  });
  Array.prototype.forEach.call(document.querySelectorAll(".kb-article"), function (art) {
    art.addEventListener("toggle", function () { if (art.open) markDone("demo-03"); });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".kb-chip"), function (chip) {
    chip.addEventListener("click", function () { markDone("demo-03"); });
  });
  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute("data-nav") === id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-30% 0px -55% 0px" });
    ["demo-01", "demo-02", "demo-03"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
  var topBtn = document.getElementById("backToTop");
  function onScroll() { if (topBtn) topBtn.classList.toggle("show", window.scrollY > 700); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener("click", function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
})();

;

(function(){
  var btn=document.getElementById("themeToggle"),meta=document.getElementById("themeColor");
  function storedTheme(){try{return localStorage.getItem("nalarlab-theme");}catch(e){return null;}}
  function cookieTheme(){try{var cs=document.cookie?document.cookie.split(";"):[];for(var i=0;i<cs.length;i++){var k=cs[i].trim();if(k.indexOf("nalarlab-theme=")===0)return k.substring(15);}}catch(e){}return null;}
  function hasExplicitTheme(){var c=cookieTheme(),st=storedTheme();return c==="light"||c==="dark"||st==="light"||st==="dark";}
  function apply(t,persist){
    document.documentElement.setAttribute("data-theme",t);
    document.documentElement.style.colorScheme=t;
    if(meta)meta.setAttribute("content",t==="light"?"#ffffff":"#14181d");
    var light=t==="light";
    if(btn){
      btn.setAttribute("aria-pressed",light?"true":"false");
      var label=light?"Switch to dark theme":"Switch to light theme";
      btn.setAttribute("aria-label",label);
      btn.setAttribute("title",label);
    }
    if(persist){
      try{localStorage.setItem("nalarlab-theme",t);}catch(e){}
      try{document.cookie="nalarlab-theme="+t+"; domain=.nalarlab.loc.cc; path=/; max-age=31536000; SameSite=Lax; Secure";}catch(e){}
    }
  }
  apply(document.documentElement.getAttribute("data-theme")==="light"?"light":"dark",false);
  if(btn)btn.addEventListener("click",function(){
    apply(document.documentElement.getAttribute("data-theme")==="light"?"dark":"light",true);
  });
  if(window.matchMedia){
    var mq=window.matchMedia("(prefers-color-scheme: light)");
    var onChange=function(e){if(!hasExplicitTheme())apply(e.matches?"light":"dark",false);};
    if(mq.addEventListener)mq.addEventListener("change",onChange);
    else if(mq.addListener)mq.addListener(onChange);
  }
})();
