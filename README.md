# embedded

A practice test for embedded systems interviews, published with GitHub Pages:
https://epeterssen.github.io/embedded/

## The test

- 30 multiple choice questions, graded automatically, each with an explanation
- 9 written and coding questions, which you grade yourself against a model answer
- Topics: C, memory and architecture, interrupts, RTOS, protocols, and hardware

You can choose topics, see explanations as you go or at the end, and retry the
questions you missed. Results are not saved when you reload the page.

## Files

- `docs/index.html`: the page, including its styles and quiz logic
- `docs/questions.js`: the question bank

There is no build step and nothing to install.

## Run it locally

Open `docs/index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000 --directory docs
```

Then go to http://localhost:8000.

## Add a question

Add an entry to the list in `docs/questions.js`. For multiple choice, put the
correct option first; the page shuffles the options.

```js
{
  topic: "Interrupts",
  q: "Your question, with `code` in backticks?",
  code: "optional code block",
  options: ["Correct answer", "Wrong", "Also wrong", "Still wrong"],
  why: "Why the first option is correct.",
},
```

Written questions use `answer` or `answerCode`, plus a `points` list, in place
of `options` and `why`. A new `topic` name appears on the start page
automatically.

## Publishing

GitHub Pages can publish a branch's root folder or `/docs`, which is why the
site lives in `docs/`. To turn it on, a repository admin does this once:

1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select the `main` branch and the `/docs` folder, then save.

After that, every push to `main` updates the site.
