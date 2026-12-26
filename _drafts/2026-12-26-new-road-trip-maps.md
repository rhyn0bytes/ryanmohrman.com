---
layout: post
title: "New Road Trip Maps, and a Memorial for Zeke and Kira"
---

For years, the map on this site tracked a simple game. My dogs had to poop in a state, and I had to spend money there, for any of us to earn a "visitation badge". Kira and Zeke earned badges in almost 30 states with me before Kira passed away in Summer 2024 and Zeke in Fall 2025.

Now Rylee and I are on the road, and it felt wrong to keep adding to their map. So the old map stays put at [/map/](/map/), preserved just the way they left it, and our trips get a map of their own at [/map/rylee/](/map/rylee/).

## What changed under the hood

- **The old map** ran on a trial copy of a commercial US map script, with the data baked into a big JavaScript settings file.
- **The new maps** run on [MapLibre GL JS](https://maplibre.org/), an open source map library, with free vector tiles from [OpenFreeMap](https://openfreemap.org/). You can zoom in, click a state to see who earned a badge, and follow the routes we drove.
- **The data** now lives in two small YAML files. Adding a state or a trip is a few lines of text, and Jekyll turns the YAML into JSON when it builds the site.

## Working with Claude

I handed the whole job to Claude in one message and asked for a plan first. It read the repo, found the trial map script and the data format, compared three map libraries, and came back with a list of decisions that were mine to make: the URLs, the library, what the new map should track, and the words at the top of each page. Once I answered those, it opened a pull request for me to review.

I'm writing up the longer version of how that back and forth worked over on [rhyn0bytes.net](https://www.rhyn0bytes.net).
