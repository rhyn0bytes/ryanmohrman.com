# Ryan Mohrman's Personal Website

This personal website is designed, built by, and managed by me as a place to share my current projects and to let people get to know me.

## Site Preview

![Site Preview](/assets/img/personal-website.jpg)

## Design

The initial design is based on [StartBootstrap's Creative Theme](https://startbootstrap.com/themes/creative/), and large modifications were made to make the website my own. The biggest change currently is to the portfolio section which now uses Bootstrap4's card example.

```html
<div class="col-lg-6 mb-4">
  <div class="card h-100">
    <a href="https://github.com/RhynoPup/ryanmohrman.com"><img class="card-img-top" src="/assets/img/personal-website.jpg" alt="Personal wbsite preview"></a>
    <div class="card-body">
      <h4 class="card-title">
        <a href="https://github.com/RhynoPup/ryanmohrman.com">Personal Website</a>
      </h4>
      <p class="card-text">The redesign of my personal website (this site). Based on a bootstrap theme from startbootstrap, I used Jekyll and 
        githubpages to build and host this website. More projects, a blog, and additional content will be added as time allows, but this project 
        has been a fun way to brush up on my design skills.
      </p>
    </div>
  </div>
</div>
```

## Road trip maps

Two pages share `_layouts/map.html` and `assets/js/road-trip-map.js` (MapLibre GL JS with OpenFreeMap tiles):

- `/map/`: the memorial map of road trips with Zeke and Kira. Data in `_data/maps/zeke-and-kira.yml`, preserved as of December 2025.
- `/map/rylee/`: road trips with Rylee. Data in `_data/maps/rylee.yml`.

To add a state badge, add the state's two-letter code under `states:` with who earned it. To add a trip, add an entry under `trips:` with a name, a color and a `route` of points (`lat`, `lng`). Points with a `name` get a pin. Jekyll prints the YAML into the page as JSON at build time, so no plugin or YAML parser is needed in the browser. State shapes come from `assets/data/us-states.geojson` (generated from the `us-atlas` package, US Census data).
