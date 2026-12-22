---
title: "A WinForms report designer gets a ribbon, dark mode and three operating systems"
date: 2026-12-22 12:00:00 -0330
read_time: "5 min read"
excerpt: "Majorsilence Reporting started as a Windows-only WinForms app. Its designer, viewer and map editor now have a new ribbon interface, still written as WinForms code, and run on Windows, macOS and Linux."
description: >-
  How a real WinForms application, the Majorsilence Reporting designer, got a modern ribbon interface
  with light and dark themes on Windows, macOS and Linux using Majorsilence.Forms.
keywords:
  - cross-platform WinForms
  - WinForms ribbon
  - WinForms dark mode
  - WinForms on Linux
  - WinForms on macOS
og_image: /assets/img/og-reporting-designer.png
---

A control gallery shows that controls work. It doesn't show that you could build a product with them.
So here is a product: the report designer from
[Majorsilence Reporting](https://reporting.majorsilence.com), with the new interface it gets in 27.x.

<div class="msf-shot" data-zoom style="margin: 28px 0;">
  <img class="only-light" style="margin: 0;" src="{{ '/assets/img/shots/reporting-designer-light.webp' | relative_url }}" alt="The report designer with a ribbon, document tabs, a report on the design surface and a properties panel" width="1440" height="900">
  <img class="only-dark" style="margin: 0;" src="{{ '/assets/img/shots/reporting-designer-dark.webp' | relative_url }}" alt="The report designer in its dark theme, with a ribbon, document tabs and a properties panel" width="1440" height="900">
</div>

There is no XAML in it and no browser control. It is `Form`s, controls, event handlers and more than
fifty `*.Designer.cs` files, and the same source runs on Windows, macOS and Linux.

## Where it came from

The project was forked from fyiReporting in 2011. It was a classic WinForms program: child windows
inside a parent window, about a hundred menu items, two bitmap toolbars and a raw property grid. It ran
on Windows.

Moving it to Majorsilence.Forms got it running elsewhere. The new interface is a second, separate step,
and it was done in the same programming model. Nobody had to learn a new UI framework to modernise it.

## What the new interface uses

**A ribbon.** `Ribbon` is a Majorsilence.Forms control with no `System.Windows.Forms` counterpart, but
its commands are ordinary `ToolStrip` items, so toolbar buttons move onto it unchanged:

```csharp
var ribbon = new Ribbon { Height = 124 };
var home = ribbon.TabPages.Add ("Home");
var clipboard = home.Groups.Add ("Clipboard");

var paste = new ToolStripSplitButton ("Paste", pasteImage);
paste.ButtonClick += (_, _) => Paste ();
clipboard.Items.Add (paste);

var stack = clipboard.Items.Add (new RibbonItemStack ());
stack.AddRow (new ToolStripButton ("Cut", cutImage));
stack.AddRow (new ToolStripButton ("Copy", copyImage));
```

It has large and small items, split buttons, hosted combo boxes, a File button, keyboard navigation and
an overflow menu for narrow windows. The designer needed those, so they went into the toolkit, where
your app can use them too.

**CSS themes.** Light and dark are two stylesheets over the same controls. These are lines from the
dark one:

```css
@theme "Modern Dark" extends Dark;

Ribbon::item:hover  { background-color: #2a2f37; }
Ribbon::checked     { background-color: #27365c; border-color: #8fb0ff; }
```

**Custom drawing.** The design surface, with its rulers, selection handles and table outlines, is painted
with `Graphics`, `Pen` and `Brush`, as it was before.

## One toolkit, four apps

The report reader has the same ribbon and tabs, plus zoom, search, page thumbnails and a parameter bar:

<div class="msf-shot" data-zoom style="margin: 28px 0;">
  <img class="only-light" style="margin: 0;" src="{{ '/assets/img/shots/reporting-reader-light.webp' | relative_url }}" alt="The report reader showing a sales report under a ribbon and a parameter bar" width="1440" height="900" loading="lazy">
  <img class="only-dark" style="margin: 0;" src="{{ '/assets/img/shots/reporting-reader-dark.webp' | relative_url }}" alt="The report reader in its dark theme, showing a sales report" width="1440" height="900" loading="lazy">
</div>

The map editor draws and edits polygons, with a list of shapes that follows the selection:

<div class="msf-shot" data-zoom style="margin: 28px 0;">
  <img class="only-light" style="margin: 0;" src="{{ '/assets/img/shots/reporting-map-light.webp' | relative_url }}" alt="The map file designer with a shape list, a map of sales regions and a property grid" width="1180" height="760" loading="lazy">
  <img class="only-dark" style="margin: 0;" src="{{ '/assets/img/shots/reporting-map-dark.webp' | relative_url }}" alt="The map file designer in its dark theme" width="1180" height="760" loading="lazy">
</div>

The fourth is the viewer control, which other applications embed.

## What went wrong

Two bugs are worth passing on, because any cross-platform desktop app can hit them.

**Fonts are not the same width everywhere.** Several dialogs worked out their smallest size before they
were scaled to the system font. On a Mac that made no difference. On Linux, where the default font is
wider, you could shrink them until the buttons were cut off. The tests on the Linux build caught it.

**"No limit" is not always a big number.** The engine measures text with a width of `int.MaxValue` to mean
"don't wrap". As a `float` that value no longer fits an `int`, and on .NET 8 with an x64 processor the
cast back gives a large *negative* number. One line measured as two. Majorsilence.Forms 26.12.1 fixes it.

Both were found by ordinary unit tests. The [headless backend]({{ '/backends/' | relative_url }}) draws
real windows to bitmaps without a display, so more than 900 interface tests run on every build.

## Try it

The interface is part of the Majorsilence Reporting 27.x alphas. With the .NET 10 SDK installed:

```bash
git clone https://github.com/majorsilence/Reporting.git
cd Reporting
dotnet run --project ReportDesigner -f net10.0
```

To see the toolkit without installing anything, open the
[control gallery in your browser]({{ '/gallery/' | relative_url }}). For your own app, start with
[getting started]({{ '/getting-started/' | relative_url }}) or the
[migration guide]({{ '/migration/' | relative_url }}).

Majorsilence.Forms is in beta and MIT licensed. If you have a WinForms app that needs to leave Windows,
[tell us what breaks](https://github.com/majorsilence/Majorsilence.Forms/issues).
