function MapChart(){
    var width = 500;
    var height = 450;

    var projection = d3.geoMercator()
                       .translate([width/150, height/150])
                       .scale(67)
                       .center([-250, 89]); 
                  
   var path = d3.geoPath()
                .projection(projection);


   var svg = d3.select("#map-container")
               .append("svg")
               .attr("width", width)
               .attr("height", height);


   d3.json("custom.geo.json")
     .then(function(json) {

    svg.selectAll("path")
       .data(json.features)
       .enter()
       .append("path")
       .attr("d", path)          
       .attr("fill", "green");
    }); 
}
window.onload=MapChart();