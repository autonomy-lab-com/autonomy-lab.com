/*
 * Self-check quiz engine — used by /self-check (English) and /es/autoevaluacion (Spanish).
 *
 * WHY IT EXISTS
 *   A free, five-minute quiz gives technicians a reason to visit before any workshop is scheduled,
 *   shows them where their gaps are, and lets them send us their score with their contact details.
 *
 * HOW IT WORKS
 *   1. The page holds one <div id="quiz" data-lang="en|es"> and one normal Netlify form (#quiz-form).
 *   2. This script loads the question bank (assets/self-check-questions.json), picks `perTopic`
 *      random questions from each topic, and shows them one at a time.
 *   3. Everything is scored in the browser. Nothing is sent anywhere while the person answers.
 *   4. At the end it shows the total, a bar per topic and an explanation for each missed question,
 *      then reveals the form with the score already written into hidden fields. The form is a plain
 *      HTML form, so sending it works exactly like the other forms on the site.
 *
 * WHAT IT IS NOT
 *   This is a self-check, not an evaluation. The correct answers are in the JSON file, which anyone
 *   can read, so a score from this page proves nothing to an employer.
 *   TODO: evaluation tests (one-time code, timer, scoring on the server) are a later stage and need
 *         a database; do not reuse this file for them.
 *
 * QUESTION BANK FORMAT (assets/self-check-questions.json)
 *   {
 *     "version": "2026-12-02-draft",        // sent with each result so we know which bank was used
 *     "perTopic": 3,                         // questions drawn from each topic per attempt
 *     "topics":   [{ "id": "loops", "en": "Control loops", "es": "Lazos de control" }, ...],
 *     "questions":[{ "id": "loops-1", "topic": "loops", "answer": 0,   // index into options
 *                    "en": { "q": "...", "options": ["...","...","...","..."], "why": "..." },
 *                    "es": { "q": "...", "options": ["...","...","...","..."], "why": "..." } }, ...]
 *   }
 *   The options must be in the same order in both languages, because `answer` is one shared index.
 */
(function () {
  "use strict";

  /* Root element of the quiz. Its data-lang attribute decides which language of the bank is shown. */
  var root = document.getElementById("quiz");
  if (!root) { return; }

  /* "en" or "es". Anything else falls back to English. */
  var lang = root.getAttribute("data-lang") === "es" ? "es" : "en";

  /* Interface text in both languages. Question text comes from the JSON bank, not from here. */
  var TEXT = {
    en: {
      loading: "Loading questions…",
      loadError: "The questions could not be loaded. Please reload the page.",
      count: "Question {n} of {total} · {topic}",
      scoreOf: "{right} of {total} correct",
      levels: ["Good place to start: the fundamentals are where the training begins.",
               "Solid base, with a few topics worth sharpening.",
               "Strong: you know your fundamentals."],
      byTopic: "Your score by topic",
      review: "What to review",
      allRight: "You answered every question correctly.",
      yourAnswer: "Your answer: ",
      rightAnswer: "Correct answer: ",
      again: "Try again with new questions",
      retry: "Try again"
    },
    es: {
      loading: "Cargando preguntas…",
      loadError: "No se pudieron cargar las preguntas. Vuelve a cargar la página.",
      count: "Pregunta {n} de {total} · {topic}",
      scoreOf: "{right} de {total} correctas",
      levels: ["Buen punto de partida: la formación empieza justo por los fundamentos.",
               "Buena base, con algunos temas que conviene reforzar.",
               "Muy bien: dominas los fundamentos."],
      byTopic: "Tu resultado por tema",
      review: "Qué repasar",
      allRight: "Respondiste bien todas las preguntas.",
      yourAnswer: "Tu respuesta: ",
      rightAnswer: "Respuesta correcta: ",
      again: "Intentar otra vez con preguntas nuevas",
      retry: "Intentar otra vez"
    }
  }[lang];

  /* The Netlify form that sends the result. Hidden until the quiz is finished. */
  var form = document.getElementById("quiz-form");

  /* Loaded question bank (see format above). */
  var bank = null;
  /* Questions chosen for this attempt, each with its options already shuffled. */
  var picked = [];
  /* One entry per answered question: { question, chosenText, correct }. */
  var answers = [];

  /**
   * Fill {placeholders} in an interface string.
   * @param {string} template  e.g. "Question {n} of {total}"
   * @param {Object} values    e.g. { n: 3, total: 18 }
   * @returns {string}
   */
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (_, key) { return values[key]; });
  }

  /**
   * Return a shuffled copy of an array (Fisher–Yates). The input is left untouched.
   * Used so the correct answer is not always in the same position and attempts differ.
   */
  function shuffled(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Create an element with optional class and text. Text is always set with textContent, never
   * innerHTML, so nothing in the question bank can inject markup into the page.
   */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  /** Name of a topic in the current language, from its id. */
  function topicName(topicId) {
    for (var i = 0; i < bank.topics.length; i++) {
      if (bank.topics[i].id === topicId) { return bank.topics[i][lang]; }
    }
    return topicId;
  }

  /**
   * Choose the questions for one attempt: `perTopic` random questions from each topic, kept in topic
   * order so the quiz follows the same path as the training page. Each chosen question gets a
   * shuffled option list where every option remembers whether it is the right one.
   */
  function pickQuestions() {
    var perTopic = bank.perTopic || 3;
    var result = [];
    bank.topics.forEach(function (topic) {
      var inTopic = bank.questions.filter(function (q) { return q.topic === topic.id; });
      shuffled(inTopic).slice(0, perTopic).forEach(function (q) {
        var options = q[lang].options.map(function (text, index) {
          return { text: text, correct: index === q.answer };
        });
        result.push({ source: q, options: shuffled(options) });
      });
    });
    return result;
  }

  /** Start (or restart) an attempt. */
  function start() {
    picked = pickQuestions();
    answers = [];
    if (form) { form.hidden = true; }
    showQuestion(0);
  }

  /**
   * Draw question number `index`. Choosing an option records it and moves straight to the next
   * question; there is no feedback until the end, so the score reflects what the person knew.
   */
  function showQuestion(index) {
    var item = picked[index];
    root.textContent = "";

    var progress = el("div", "quiz-progress");
    var bar = el("span");
    bar.style.width = Math.round((index / picked.length) * 100) + "%";
    progress.appendChild(bar);
    root.appendChild(progress);

    root.appendChild(el("p", "quiz-count", fill(TEXT.count, {
      n: index + 1, total: picked.length, topic: topicName(item.source.topic)
    })));

    var question = el("p", "quiz-q", item.source[lang].q);
    question.id = "quiz-question";
    question.tabIndex = -1;
    root.appendChild(question);

    var list = el("div", "quiz-options");
    list.setAttribute("role", "group");
    list.setAttribute("aria-labelledby", "quiz-question");
    item.options.forEach(function (option) {
      var button = el("button", "", option.text);
      button.type = "button";
      button.addEventListener("click", function () {
        answers.push({ item: item, chosenText: option.text, correct: option.correct });
        if (index + 1 < picked.length) { showQuestion(index + 1); } else { showResults(); }
      });
      list.appendChild(button);
    });
    root.appendChild(list);

    /* Keep the question in view on phones, where the previous question may have been scrolled. The button
       just pressed is gone, so move the keyboard (and screen reader) to the new question. */
    if (index > 0) {
      if (root.scrollIntoView) { root.scrollIntoView({ block: "start" }); }
      question.focus({ preventScroll: true });
    }
  }

  /** Draw the results and reveal the form with the score filled in. */
  function showResults() {
    var total = answers.length;
    var right = answers.filter(function (a) { return a.correct; }).length;
    var share = total ? right / total : 0;
    /* Three bands: under 50%, 50–79%, 80% and up. */
    var level = share >= 0.8 ? 2 : (share >= 0.5 ? 1 : 0);

    root.textContent = "";
    var score = el("p", "quiz-score", fill(TEXT.scoreOf, { right: right, total: total }));
    score.tabIndex = -1;
    root.appendChild(score);
    root.appendChild(el("p", "quiz-level", TEXT.levels[level]));

    /* Per-topic bars. `summary` is also what gets sent in the form, in plain text. */
    root.appendChild(el("h2", "", TEXT.byTopic));
    var topicList = el("ul", "quiz-topics");
    var summary = [];
    bank.topics.forEach(function (topic) {
      var forTopic = answers.filter(function (a) { return a.item.source.topic === topic.id; });
      if (!forTopic.length) { return; }
      var ok = forTopic.filter(function (a) { return a.correct; }).length;
      var row = el("li");
      row.appendChild(el("span", "", topic[lang]));
      var barWrap = el("span", "bar");
      var bar = el("span");
      bar.style.width = Math.round((ok / forTopic.length) * 100) + "%";
      barWrap.appendChild(bar);
      row.appendChild(barWrap);
      row.appendChild(el("span", "", ok + "/" + forTopic.length));
      topicList.appendChild(row);
      /* English topic names in the summary so every result reads the same in the inbox. */
      summary.push(topic.en + " " + ok + "/" + forTopic.length);
    });
    root.appendChild(topicList);

    /* Missed questions with the right answer and the reason: this is the part people learn from. */
    root.appendChild(el("h2", "", TEXT.review));
    var missed = answers.filter(function (a) { return !a.correct; });
    if (!missed.length) {
      root.appendChild(el("p", "", TEXT.allRight));
    } else {
      var review = el("div", "quiz-review");
      missed.forEach(function (a) {
        var text = a.item.source[lang];
        var box = el("details");
        box.appendChild(el("summary", "", text.q));
        box.appendChild(el("p", "small", TEXT.yourAnswer + a.chosenText));
        box.appendChild(el("p", "right", TEXT.rightAnswer + text.options[a.item.source.answer]));
        box.appendChild(el("p", "", text.why));
        review.appendChild(box);
      });
      root.appendChild(review);
    }

    /* Promise new questions only when the bank has more than one attempt uses. */
    var hasMore = bank.questions.length > (bank.perTopic || 3) * bank.topics.length;
    var again = el("button", "btn dark", hasMore ? TEXT.again : TEXT.retry);
    again.type = "button";
    again.addEventListener("click", function () {
      start();
      if (root.scrollIntoView) { root.scrollIntoView({ block: "start" }); }
      document.getElementById("quiz-question").focus({ preventScroll: true });
    });
    root.appendChild(again);

    /* Hand the result to the form. The person still decides whether to send it. */
    if (form) {
      form.elements["score"].value = right + "/" + total;
      form.elements["topics"].value = summary.join(", ");
      form.elements["missed"].value = missed.map(function (a) { return a.item.source.id; }).join(", ");
      form.elements["bank-version"].value = bank.version || "";
      form.hidden = false;
    }
    if (root.scrollIntoView) { root.scrollIntoView({ block: "start" }); }
    score.focus({ preventScroll: true });
  }

  /* Load the bank, then start. The path is absolute so the same script works from /es/ too. */
  root.textContent = TEXT.loading;
  fetch("/assets/self-check-questions.json")
    .then(function (response) {
      if (!response.ok) { throw new Error("HTTP " + response.status); }
      return response.json();
    })
    .then(function (data) { bank = data; start(); })
    .catch(function () { root.textContent = TEXT.loadError; });
})();
