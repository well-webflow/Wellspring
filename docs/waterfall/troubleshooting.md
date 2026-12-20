# Troubleshooting

## The slider published as an empty block

It has no `.swiper-slide` elements. Check the browser console for:

```
Skipping "My Slider": no .swiper-slide elements found.
```

Add a slide inside the `.swiper-wrapper` — see [Add
slides](/waterfall/create#add-slides).

## Nothing happens on the published site

Check that the **Setup** tab shows the script installed, and that you have published since
installing it.

## The slider does not move on the canvas

It is not supposed to. Webflow does not run site scripts in the Designer, so sliders only move
on the published site or in Preview Mode with Custom Code turned on.

## A setting had no effect

Settings are written when you click **Save**, and apply on the published site. Make sure you
saved, then published.

## After updating Waterfall, a slider fell back to default settings

A breaking update renames attributes, and Waterfall ignores names it no longer recognises, so
the settings on the old names revert to their defaults. The **Setup** tab warns you before
applying an update like this, and its changelog lists what changed.

Re-apply the affected settings in the **Edit** tab and publish again.

## The Setup tab shows an "Install Code" button

Installing normally takes one click — **Install** authorizes the App and registers the script
together. If **Install Code** appears afterwards, the authorization went through but registering
the script did not. Click it to finish, then publish.

## Two sliders on the page conflict, or a slider behaves oddly

If you installed SwiperJS yourself, remove it. Waterfall carries its own copy, and two versions
of Swiper on one page will conflict — see [Dependencies](/waterfall/#dependencies).
