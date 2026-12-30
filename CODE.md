# Writing code here

This page says how the code is written, and what a review refuses.

One question settles most choices: **how much must somebody know to change this safely?** Of two
ways, the better one asks for less. It is not always the shorter one, and seldom the quicker one to
write.

## An example

Take a module that keeps a small file on the card. Its caller would write this, and no more:

```js
const file = keptFile("/home/pi/PlanktoScope/logbook.json", [])

await file.change((entries) => [...entries, entry])
```

The module knows the rest. The file is whole whenever the power is cut, two changes made at once are
both kept, and a damaged file is put aside instead of stopping whoever reads it.

The same thing written on the spot is refused, although it is short and seems to work:

```js
const entries = JSON.parse(await readFile(PATH, "utf8"))
await writeFile(`${PATH}.new`, JSON.stringify([...entries, entry]))
await rename(`${PATH}.new`, PATH)
```

It fails while there is no file yet, loses one of two changes made at once, and is over before the
card has the change. Each of these can be put right here, and stays wrong in the other copies.

## The rules

1. **A module does much and asks for little.** Few functions, each named after what its caller
   wants. What is asked most often is the simplest to ask.

   *Refused:* a function, a class or a file that takes as long to learn as the lines it replaces.

2. **Each fact has one home.** A topic of the bus, a limit, a unit, the format of a file, a sentence
   on the screen: one module knows it, and the others ask that module.

   *Refused:* the same fact written twice; a change that is only right once another file has changed
   with it.

3. **The difficulty stays inside.** The module deals with the power that goes, the slow network, the
   button pressed twice. Its callers get no option to set, no order to follow, no warning to
   remember.

   *Refused:* an option that its caller cannot choose better than the module can; functions that
   only work when they are called in the right order.

4. **The best error is one that cannot happen.** Look first for the definition that makes the odd
   case an ordinary one: to remove what is already gone is no error. What remains is handled in one
   place, or told to a person with what to do about it. What the caller has to know is never hidden:
   a Stop that did not arrive is said.

   *Refused:* an error caught and dropped; a message that does not say what to do; code that reads a
   message to find out what went wrong.

5. **Each layer adds something.** Whoever goes through it gets more than by asking what is behind.

   *Refused:* a function that only hands its arguments on; a file that only exports what another one
   exports.

6. **Code is cut by what it knows, not by its length.** Two parts that share a secret are one
   module, however long it is.

   *Refused:* a file cut because it was long; two files that can only be understood together.

7. **There is one way of doing each thing.** See how the repository does it already, and do the
   same. A better way takes the place of the old one everywhere.

   *Refused:* a second way beside the first.

8. **Nothing is written in advance.** What nobody uses today is deleted: git keeps it.

   *Refused:* an option that nobody sets; a state that cannot occur; a guard against what cannot
   happen; code left in a comment.

9. **A name says what the thing is**, so well that a reader guesses right, and the same thing has
   the same name everywhere. When no name comes, the thing is not clear yet.

   *Refused:* a name that would suit anything; one name for two things; two names for one thing.

10. **A comment says what the code cannot**, and most code needs none. At the door of a module,
    what it is for when its name does not say it. Beside a number, its unit and where it comes from.
    Beside a strange line, the reason that keeps somebody from undoing it. The story of a change
    goes into its commit.

    *Refused:* a comment that says the code again, tells the past, or is no longer true; a number
    without its unit.

11. **After a change, the code looks as if it had always been so.** The tidying that a change needs
    comes before it, in a commit of its own.

    *Refused:* a special case beside an ordinary one that could cover it; a commit that tidies and
    also changes what the software does.

12. **A test says what a module promises**, not how it keeps its word.

    *Refused:* a fix without the test that fails without it; a test that reads the source, or that
    breaks when only the inside has changed.

Before a new module, draw two designs that really differ. Keep the one whose callers are simpler,
and say in the pull request which one you left, and why.

## In a review

A refusal names the rule and the line, and says what would be simpler. It is about what the change
adds: what was there before is another piece of work. When two ways are as easy to read, the
author's stays. The layout is not discussed: `just format` writes it, and `just test` checks it.

Every rule here can go too far, and two of them can pull apart. Then the question at the top
decides.

The rules come from John Ousterhout's *A Philosophy of Software Design*, in our words and tried on
this code.
