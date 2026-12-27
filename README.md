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

To add a state badge, add the state's two-letter code under `states:` with who earned it. To add a trip, add an entry under `trips:` with a name, a color and a `route` of points (`lat`, `lng`). The points steer the route onto the right highways. Add `overnight: true` (and a `name`) to a point to give it a dot on the map.

### Road-following route lines

The map draws each trip from `assets/data/routes/<map>/<trip-id>.geojson` when that file exists, and falls back to straight lines between the points. To build or refresh those files after changing a route:

```sh
ruby scripts/build_routes.rb rylee
git add assets/data/routes
```

The script asks OSRM's public demo server for driving directions through each trip's points (no key needed, light use only). Set `OSRM_URL` to use another OSRM server. If a line takes a small detour into a town, move that point onto the highway or delete it, then run the script again.

Jekyll prints the YAML into the page as JSON at build time, so no plugin or YAML parser is needed in the browser. State shapes come from `assets/data/us-states.geojson` (generated from the `us-atlas` package, US Census data).
