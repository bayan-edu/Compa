# Compa for older learners

[Open the Arabic motion preview](animation/demo.html) to select any of Noro's
33 states, play the sequence or reduce motion. The page runs locally from
the checked-in SCORM bundle. Run `npm run build` after changing the source.

![Noro moving between lesson poses](images/noro-motion.gif)

## Noro

The ivory shell has a recessed navy display, two white eyes and a small
mouth. The teal pointer sits on the viewer's left and the gold one on the
right. Each pointer has bevelled edges and a white light strip. They move
as rigid parts and can pass in front of the shell.

```html
<script src="dist/compa.scorm.js"></script>
<luminous-sprite id="guide" age-tier="teen" state="idle" size="180"></luminous-sprite>
```

Use `age-tier="teen"` or `age-tier="adult"` for this design. The default
edition is `young`. Calling `setAgeTier('teen')` switches a live sprite and
keeps its current action. Older Noro starts with calm motion unless a
motion style is specified. The four motion profiles work in both editions.

| State or alias | Movement |
| --- | --- |
| idle, sleep | Hover and blink, or lower both pointers and close the eyes |
| directing, hint | Send the teal pointer to a target or flash a hint with the gold pointer |
| thinking, listening | Fold the arms, tap the chin twice and look up at an emerging thought bubble, or turn towards teal sound waves |
| speaking, loading | Show five audio bars or a three-dot progress indicator |
| welcome, encourage | Wave the teal pointer or nod twice |
| mastery, star | Lift both pointers or display a gold star |
| thumbs_up, like, celebrate, high_five | Raise, draw in, clap or extend the pointers |
| try_again, misconception, oops | Show a retry arrow, scan with teal light or shrug |
| spin, shake_no, cartwheel, flying, vertical_spin | Turn, shake, roll, soar or flip |

### Pointing in a lesson

Select **التوجيه** in the Arabic preview, then choose either numbered target or
click on the stage. Use the following calls independently in a lesson.

```js
const guide = document.getElementById('guide');
guide.pointTo('#next-step');                  // Selector or DOM element
guide.pointTo({ x: 320, y: 140 });           // Viewport pixels, like clientX/clientY
guide.setState('idle');                       // Recall the arm
```

The arm turns in flight and stops at the near edge of an element. It tracks
the element until the state changes. Reduced motion places it immediately.
The minimal profile skips the roll. A parent with clipped overflow can
hide the arm, so place the sprite in an unclipped layer above the lesson.

### Lesson gestures

| State | Behaviour |
| --- | --- |
| 25 `waiting` | Rest both pointers low with a small breathing motion while waiting for an answer. |
| 26 `nod_yes` | Nod twice and hold a teal check mark. |
| 27 `compare` | Point at two choices while looking from one to the other. |
| 28 `trace` | Follow the points in the supplied reading order at a uniform speed, then hold. |
| 29 `step_aside` | Shrink and retreat to a lower corner inside the sprite. Return by changing state. |
| 30 `questioning` | Tilt, raise the teal pointer and display a question mark. |
| 31 `explaining` | Alternate the arms with the speech waveform. Supports `setAudioLevel()`. |
| 32 `farewell` | Give a short teal wave, bring the arm across the chest and bow. |
| 33 `entrance` | Peek through a tear, duck back, wave with the teal arm and step through. |

```js
// Use these at separate points during a lesson.
guide.compare(document.querySelector('#first'), document.querySelector('#second'));
guide.trace([...document.querySelectorAll('.word')]);
guide.trace([{ x: 480, y: 180 }, { x: 320, y: 180 }, { x: 190, y: 240 }]);
guide.setState('step_aside', { side: 'left' }); // Defaults to right.
guide.setState('idle');
```

Comparison and tracing accept DOM elements or viewport points. Select
**المقارنة** or **التتبّع** in the preview to see the supplied targets.

### One-shot entrance

![Noro's entrance](images/noro-entrance.gif)

Use `<luminous-sprite age-tier="teen" state="entrance"></luminous-sprite>`
to start on mount or call `guide.setState('entrance')` to replay. After
4.6 seconds the controller switches to idle. Another state interrupts the
entrance immediately. Reduced motion shows a still smile instead. The split
stays inside Noro's SVG and leaves the lesson controls accessible.
The Arabic preview plays it once on load. Select **إعادة الدخول** to replay.

### Depth and applause

![Three claps, horizontal spin, vertical spin and cartwheel](images/noro-depth.gif)

The [projection code](../../src/teen-depth.js) rotates the shell and arms in
three dimensions. Each solid has a front, a bevelled rim and a back. The SVG
renderer projects them with an orthographic camera and shades the side panels
using their normals. Use `guide.setYaw(90)` for the profile, `180` for the
back and `0` to reset. The `applause` state turns the two arms inward for
three contacts per cycle. Teal and gold waves expand on contact. Reduced
motion keeps a still pose.

The [SVG and poses](../../src/teen-sprite.js) use the shared
[animation controller](../../src/luminous-sprite.js). The optional
[helper](animation/compa-teen.js) maps the older design names to the
controller. The original [concept art](images/noro-smogblot-teen.webp)
and [leaf study](images/logo-leaf-pointing-system.png) are archived here.

## Smogblot

The preview retains the original CSS reference for Smogblot under a
collapsible section. The game character remains in `games/assets/`.

- Square/blocky rectangular monolith: flat top, straight vertical sides,
  charcoal-slate body, black horizontal visor slit, narrow amber eyes,
  thin rust crack lines, tattered dark wings, grey fog at the base.
- Symbolises ignorance, confusion and carelessness. Imposing, never horror,
  never shaming the learner.
- Smogblot stays dark in every context. Light/dark polarity is fixed.

### Smogblot (maps onto the existing 12 states)

| Teen state | Behaviour | Existing states |
| --- | --- | --- |
| lurk | fog, half-hidden, watching | 02_lurk |
| blocking | square block, wings spread | 03_blocking |
| fog_cast | fog spreads over the question | 06_fog_cast |
| temptation | leans in, offers the wrong impulse (rare, never insulting) | 04_taunt |
| annoyed | recoils from light | 08_annoyed |
| hit | crack glows, shrinks slightly | 10_hit |
| defeated | fog thins, retreats | 11_defeated |
| banished | dissolves into thin fog | 12_banished |

Rules: silence during timed tests; a struggling learner sees less Smogblot,
not more; reduce/disable option for both characters; respect
`prefers-reduced-motion`.

## Voice roles

- Landing/marketing video: a composed, natural teacher voice introduces the
  characters and their roles; the characters act silently.
- Noro is a companion/guide, not a replacement teacher: pointing,
  diagnosing mistakes, encouraging. Character voice, if used inside the
  platform, is short lines only, with a calmer, clearer guide mode for
  in-lesson direction.
- Smogblot is mostly silent; rare temptation line only, answered by Noro.
