# Create a Waterfall

Make sure the Waterfall script is installed before you start — see [Overview](/waterfall/).

## Create a Static Waterfall

1. Select the element that should **contain** the slider — a section, container or div.
2. Give the slider a name.
3. Click **Create**.

Waterfall builds this structure inside the element you selected:

```
.my-slider                              ← the waterfall wrapper, stores attributes
└── .swiper.my-slider
    └── .swiper-wrapper.my-slider
        └── .swiper-slide.my-slider     ← your content goes in here
        └── .swiper-slide.my-slider     ← duplicate to create new slides
```

The name you choose becomes a class on those elements, so each slider on a page can be styled
separately.

::: tip Where you can create
You cannot create a slider inside another slider's wrapper, its `.swiper`, or its
`.swiper-wrapper` — the panel will tell you to pick a different element. Those positions break
the slider that is already there. Creating one inside a `.swiper-slide` **is** allowed; see
[Nested sliders](/waterfall/advanced#nested-sliders).
:::

## Create a CMS Waterfall

Choose **CMS** instead of **Static** when you create the slider. Waterfall classes a Collection
List for you:

| Webflow element | Becomes |
| --- | --- |
| Collection List Wrapper | `.swiper.my-slider` |
| Collection List | `.swiper-wrapper.my-slider` |
| Collection Item | `.swiper-slide.my-slider` |

Your content goes inside the **Collection Item**, exactly as it would inside a static slide. Do not duplicate anything — the Collection List produces one slide per item.

## Add slides

A new slider has one empty `.swiper-slide`. **That element is your first slide, and everything
that should appear on it goes inside it** — text, images, links, components, whatever the slide
should show.

Content placed outside `.swiper-slide` is not part of any slide and will not move with the
slider.

## Add more slides

**Duplicate the `.swiper-slide` element.** Each copy is one more slide, and duplicating keeps
the content and styling you have already set up, so it is usually quickest to finish your first
slide and then duplicate it.

::: danger A slider with no slides does not start
If there is no `.swiper-slide` inside it, Waterfall skips the slider entirely and your published
page shows an empty block. The browser console says:

```
Skipping "My Slider": no .swiper-slide elements found.
```
:::