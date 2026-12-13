/*!
 * leaflet.countries — extends leaflet.regions. Works with Leaflet 1.x and 2.x.
 * Requires leaflet.regions to be loaded first.
 */
(function (L) {
  'use strict';

  if (!L || !L.RegionsLayer) {
    throw new Error('leaflet.countries requires leaflet.regions to be loaded first.');
  }

  function toUpperSafe(val) {
    return (val === null || val === undefined) ? '' : String(val).toUpperCase();
  }

  function syncCountryAliases(layer) {
    layer.countries = layer._data;
  }

  class CountriesLayer extends L.RegionsLayer {
    constructor(options) {
      super(options);
      syncCountryAliases(this);
    }

    // Support { countries: { US: {...} } } wrapper in addition to base { regions: {...} }
    _indexData(input) {
      if (input && typeof input === 'object' && !Array.isArray(input) &&
          input.countries && typeof input.countries === 'object') {
        super._indexData(input.countries);
      } else {
        super._indexData(input);
      }
      syncCountryAliases(this);
    }

    setData(data) {
      super.setData(data);
      syncCountryAliases(this);
    }

    getCountries() {
      return this.getRegions();
    }

    setCountry(code, patch) {
      this.setRegion(code, patch);
      syncCountryAliases(this);
    }
  }

  // Leaflet 1.x keeps defaults on the prototype; give this class its own copy.
  if (/^1\./.test(L.version)) {
    CountriesLayer.prototype.options = Object.create(L.RegionsLayer.prototype.options);
  }
  CountriesLayer.mergeOptions({
    featureKey: function (feature) {
      var props = feature && feature.properties ? feature.properties : {};
      var a2 = toUpperSafe(props.ISO_A2 || props.ISO2 || props.iso2 || props.code || feature.id || '');
      // Natural Earth uses "-99" for countries missing ISO_A2; fall back to ISO_A2_EH.
      if (a2 === '-99' || a2 === '') {
        a2 = toUpperSafe(props.ISO_A2_EH || '');
      }
      return a2;
    },
    labelColor: '#222',
    label: function (feature) {
      var props = feature && feature.properties ? feature.properties : {};
      return props.name || props.ADMIN || '';
    }
  });

  L.CountriesLayer = CountriesLayer;

  L.countriesLayer = function (options) {
    return new L.CountriesLayer(options);
  };
}(window.L));
