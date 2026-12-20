# Advanced

## Nested sliders

A slider can live inside another slider's slide. Create the inner one with a `.swiper-slide`
selected.

If the inner slider runs in the **same direction** as the outer one, turn on **Nested** under
Touch & Click. It sets `wtf-nested`, which tells the slider to hand touch gestures to the right
slider.

Leave it off when the two run in different directions — a vertical slider inside a horizontal
one, for instance — because the setting is only meant for matching directions.

::: tip Where a nested slider can go
A slider can go inside a `.swiper-slide`, but not inside another slider's wrapper, its
`.swiper`, or its `.swiper-wrapper`. Those positions break the slider that is already there, and
the panel will tell you to pick a different element.
:::
