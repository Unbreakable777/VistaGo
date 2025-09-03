mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
    container: 'map', // container ID
    center: listing.geometry.coordinates, // starting position [lng, lat] 
    zoom: 11 // starting zoom
    // we can use style url also (eg. dark v-11);
});

 const marker1 = new mapboxgl.Marker({color : "red"})
        .setLngLat(listing.geometry.coordinates) //listing.geometry.coordinates
            .setPopup(new mapboxgl.Popup({offset:25})
            .setHTML(`<h4>${listing.title}</h4><p>Exact Location will beprovided after booking</p>`))
        .addTo(map);

// As this is a public folder so we can't access those coordinates. so we have to use through ejs
