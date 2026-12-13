# leaflet.countries

A Leaflet plugin for highlighting countries and controlling their labels on a GeoJSON map.

[![Leaflet 1.x | 2.0 beta](https://img.shields.io/badge/Leaflet-1.x%20%7C%202.0%20beta-green)](https://leafletjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

## Demo Pages

- **[Simple Demo](https://ericdalnas.github.io/leaflet.countries/demo/index.html)** — World map colored by continent using Natural Earth data.
- **[Leaflet 2.0 Demo](https://ericdalnas.github.io/leaflet.countries/demo/leaflet2.html)** — The same simple usage on Leaflet 2.0.
- **[Manual label adjustment example](https://ericdalnas.github.io/leaflet.countries/demo/manual-labels.html)** — Manual label placement demo for countries with complex geometries.

## Browser usage

```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="./vendor/leaflet.regions.js"></script>
<script src="./src/leaflet.countries.js"></script>
```

### Leaflet 2.0

Leaflet 2 is an ES module, so use its global build (`leaflet-global.js`) to keep a global `L`. The plugin works with both versions; on 2.0 use `new` instead of the removed factory functions.

```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@2.0.0-beta.6/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@2.0.0-beta.6/dist/leaflet-global.js"></script>
<script src="./vendor/leaflet.regions.js"></script>
<script src="./src/leaflet.countries.js"></script>
<script>
  const map = new L.Map('map').setView([48, 8], 5);
  new L.CountriesLayer({ geoJsonUrl: 'countries.geojson', color: 'transparent' }).addTo(map);
</script>
```

## Quick Start

Create the layer with transparent fills to leave countries unhighlighted. Country borders and labels remain visible. This example assumes you have already created a Leaflet map named `map`.

```js
var countries = L.countriesLayer({
  geoJsonUrl: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson',
  color: 'transparent'
}).addTo(map);
```

### Highlight a Country

Use `setCountry` to turn a country's fill on and off. Country keys use ISO alpha-2 codes.

```js
countries.setCountry('US', { color: '#3778c2' }); // Highlight the United States
countries.setCountry('US', { color: null });      // Remove its highlight
```

### Show or Hide Labels

Labels are shown by default. Set the label to an empty string for every feature to hide them, then restore a label function to show them again.

```js
countries.setOptions({
  label: function () { return ''; }
});

countries.setOptions({
  label: function (feature) {
    var props = feature.properties || {};
    return props.name || props.ADMIN || '';
  }
});
```

## Data Properties

Each country in the `data` object supports the following properties:

- `color` - Fill color of the country
- `borderColor` - Border color (default: `#555`)
- `fillOpacity` - Fill opacity (default: `1`)
- `label` - Custom label text
- `labelColor` - Label text color
- `labelLatLng` - **Manual label placement** - coordinates where the label should appear instead of at the feature center. Accepts either `[lat, lng]` array format or `{lat: lat, lng: lng}` object format.
- `popupContent` - HTML content for popup
- `popupAction` - When popup opens: `'click'` (default) or `'hover'`

## Manual Label Placement

For countries with complex geometries or scattered territories (like Spain with territories in Africa), you can manually specify where the label should appear using `labelLatLng`:

```js
var layer = L.countriesLayer({
  geoJsonUrl: '...',
  data: {
    ES: {
      color: '#ff9500',
      labelLatLng: [39.5, -3.7],  // Place label over mainland Spain
      popupContent: '<b>Spain</b>'
    },
    US: {
      color: '#0047ff',
      labelLatLng: { lat: 39.8283, lng: -98.5795 }  // Geographic center
    }
  }
}).addTo(map);
```

## Data Sources

The demos use **Natural Earth 1:110m Admin 0 Countries** GeoJSON, which is in the **public domain**.

> Made with Natural Earth. Free vector and raster map data @ [naturalearthdata.com](https://www.naturalearthdata.com/).

Relevant field names in the Natural Earth dataset:
- `ISO_A2` — 2-letter ISO 3166-1 alpha-2 country code
- `NAME` — common country name
- `ADMIN` — administrative name
- `CONTINENT` — continent name

Some records use `ISO_A2 = "-99"` — notably France and Norway, whose overseas territories complicate ISO assignment. Natural Earth provides `ISO_A2_EH` ("edit hack") which supplies the correct code for those sovereign countries. A second quirk is that dependencies and territories (French Guiana, Greenland, etc.) are separate features with `TYPE = "Dependency"` — allowing `ISO_A2_EH` to fall through for them would mislabel them as their sovereign (e.g. French Guiana appearing as France).

The recommended helper pattern checks `TYPE` before using the EH fallback:

```js
function neIso2(props) {
  var a2 = props.ISO_A2 || '';
  if (a2 === '-99') {
    var type = props.TYPE || '';
    if (type === 'Sovereign country' || type === 'Country') a2 = props.ISO_A2_EH || '';
  }
  return String(a2).toUpperCase();
}

function keepIsoCountryFeatures(geojson) {
  geojson.features = geojson.features.filter(function (feature) {
    return /^[A-Z]{2}$/.test(neIso2(feature.properties || {}));
  });
  return geojson;
}
```

`TYPE = "Country"` covers de facto independent countries like Kosovo and Taiwan that lack full UN recognition.
