# Waterfall - Sliders & Marquees for Webflow

This documentation explains how to set up, customize, and manage Waterfall in Webflow, including common use cases and best practices.

Waterfall is created to help build, design, and edit sliders and marquees directly in Webflow. With over 250+ settings to configure, you can create highly customized designs in Webflow and empower them using the visual editor.  The Waterfall App writes attributes onto your elements, and a script reads those attributes and configures SwiperJS instances automatically.

- [Create](/waterfall/create) — build a slider and add slides
- [Edit](/waterfall/edit) — change a slider's settings and publish
- [Troubleshooting](/waterfall/troubleshooting) — when something does not work
- [Advanced](/waterfall/advanced) — nesting and other less common setups

## Install Wellspring

In the Webflow App Marketplace, install the Wellspring App, which is the home for Waterfall and other future solutions in development.

Authorize the App for any sites you want to use Waterfall on, then launch the Wellspring App in the Apps panel.

## Install the Waterfall script

The attributes created by the App will not work until the Waterfall script is installed on your site. Currently, the App only supports site-wide installation.

1. Open the **Wellspring** app and choose **Waterfall**.
2. On the **Setup** tab, click **Install** and approve the authorization window that opens.
3. **Publish your site.**

Once you have created waterfalls, you can enter **Preview Mode** and turn on Custom Code to preview instances before publishing.

## Dependencies

**⚠️ IMPORTANT ⚠️**

Waterfall bundles SwiperJS 14.4.0 to provide functionality. If you have SwiperJS already installed on your site, you should remove it from the site and all pages. Waterfall carries its own copy, and two versions of Swiper on one page will conflict. Swiper instances created without Waterfall should still work after removing, but check for breaking changes if you were using an older version of SwiperJS.

## Update Waterfall

As updates to Waterfall become available, they will appear in the **Setup** tab. Review the changelog in the docs here for any breaking changes before updating.

## Uninstall Waterfall

1. In **Waterfall > Setup**, click **Uninstall**. Confirm Uninstall in the confirmation box below.
2. Publish your site afterwards to remove the code from the live site.
3. Your sliders and their attributes stay on the canvas, but they will not run until Waterfall is installed again. You can manually remove the attributes if no longer needed.

## Uninstall the Wellspring App

1. Navigate to **Site Settings > Apps & Integrations**
2. Under **Connected Apps** find **Wellspring** and click View Details.
3. At the bottom, click **Uninstall App**.
