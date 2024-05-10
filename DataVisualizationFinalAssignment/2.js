//Debug1
function MapChart(sliderValue){
    var sliderValue = sliderValue;
    var width = 500;
    var height = 450;

    var color = d3.scaleQuantize()
                   .range(["#feebe2",  // Lightest color
                            "#fcc5c0",
                            "#fa9fb5",
                            "#f070a6",
                            "#e64c8c",
                            "#ce2369",
                            "#b71d4f",
                            "#9f1636",
                            "#de2730"   // Darkest color
                  ]); 

    function oriFill(d){
      var value = d.properties.deaths;
                  if (value) {
                      return color(value);
                  } else {
                      return "#ccc"; // Default color if no data available
                  }
    }
    var hoverFill = "orange"

    function handleHoverEffect(element, hoverFill, oriFill){
      //pre-append the title element
      element.append("title")
          .attr("fill", "transparent")
          .text(function(d){
              return "This value is " + d;
          });

      element
          .on("mouseover", function(event, d){

              d3.select(this)
                  .transition()
                  .duration(50)
                  .ease(d3.easeCubicInOut)
                  .attr("fill", hoverFill);

              svg.append("text")
                  .attr("id", "tooltip")
                  .attr("text-anchor", "middle")
                  .attr("font-family", "sans-serif")
                  .attr("font-size", "11px")
                  .attr("font-weight", "bold")
                  .attr("fill", "black")
                  .text(d)
          })
          .on("mouseout", function(d){

              d3.select(this)
                  .transition()
                  .duration(250)
                  .ease(d3.easeCubicInOut)
                  .attr("fill", function(d){
                    return oriFill(d)
                  });

              d3.select("#tooltip") //select the pre-appended text
                  .remove()
          });
  }

  var projection = d3.geoMercator()
                       .translate([width/2, height/2])
                       .scale(48)
                       .center([10, 54]); 
                  
  var path = d3.geoPath()
                .projection(projection);


  var svg = d3.select("#map-container")
               .append("svg")
               .attr("width", width)
               .attr("height", height);

  //Debug2    
  var clickFunction=function(event, d) 
  {
    console.log("Hi");

    var selected = !d.properties.selected; 
    // Toggle selected state
    d.properties.selected = selected;        //***

    d3.select(this)
        .attr("fill", function(d) {
            return "#FF69B4";
        });
    
    var selectedCountries = getSelectedCountries();
    //exportData2(selectedCountries);
    //console.log(selectedCountries);
    displayVisualization('line graph', selectedCountries)
    
  }
    

       d3.csv("processed_data.csv")
         .then(function(data) {    
            var filteredData = data.filter(function(d) 
            {
                return d.Week == sliderValue;
            });

            color.domain([
              d3.min(filteredData, function(d) { 
                return +d.Deaths; 
              }),
              d3.max(filteredData, function(d) { 
                return +d.Deaths; 
              })
            ]);

           d3.json("place.json")
             .then(function(json) {

              // Merge data
              for (var i = 0; i < filteredData.length; i++) {
                var Country = filteredData[i].Country; 
                var Week = filteredData[i].Week;
                var Deaths = parseFloat(filteredData[i].Deaths);
                var Percentage_of_deaths = parseFloat(filteredData[i]["Percentage of deaths"]);
                //Debug3--

                for (var j = 0; j < json.features.length; j++)  
                {
                  json.features[i].properties.hoverEnabled = true;
                  var jsonCountry = json.features[j].properties.sovereignt;
                  if (Country == jsonCountry) {
                    json.features[j].properties.week = Week;
                    json.features[j].properties.deaths = Deaths;
                    json.features[j].properties.percentage_of_deaths = Percentage_of_deaths;  
                    break;
                  }
                }

              }

             svg.selectAll("path")
                .data(json.features)
                .enter()
                .append("path")
                .attr("d", path)
                .attr("fill", function(d){
                  return oriFill(d);
                })
                .call(handleHoverEffect, hoverFill, oriFill)
                .on("click", clickFunction);
          });
        }); 
            
}

//___________________________________________________________//
//Data Creation//

//Debug7
function getSelectedCountries() {
    var selectedCountries = [];
    d3.selectAll("path")
      .each(function(d) {
        if (d.properties.selected) {
          var countryData = {
            name: d.properties.sovereignt,
            week: d.properties.week,
            death: d.Deaths
          };
          selectedCountries.push(countryData);
        }
      });
    return selectedCountries;
}

function exportData2(countryData) {
  var chartData = countryData;
  lineChart(chartData);
}



//___________________________________________________________//
//Visualization Function//

function lineChart(chartData) { 

      var w = 600;
      var h = 350;
      
      var dataset = [];

      var padding = 55;


      function lineChar(dataset, svg){

          xScale = d3.scaleTime()
                  .domain([
                      d3.min(dataset, function(d) { return d.Week; }),
                      d3.max(dataset, function(d) { return d.Week; })
                  ])
                  .range([padding, w - padding]);

          var xAxis = d3.axisBottom()
                          .ticks(9)
                          .scale(xScale);

          yScale = d3.scaleLinear()
                      .domain([0, d3.max(dataset, function(d) { return d.Deaths; })
                      ])
                      .range([h - padding, padding]);

          var yAxis = d3.axisLeft()
                          .ticks(10)
                          .scale(yScale);

          var line = d3.line()
                          .x(function(d) { return xScale(d.Week); })
                          .y(function(d) { return yScale(d.Deaths); });

          var svg = d3.select("#chart")
                      .append("svg")
                      .attr("width", w)
                      .attr("height", h);

                      
          //var area = d3.area()
          //            .defined(function(d) { return d.number !== undefined; })
          //            .x(function(d) { return xScale(d.date)})
          //            .y0(function() { return yScale.range()[0]; })
          //            .y1(function(d) { return yScale(d.number); });
//
          //        svg.append("path")
          //            .datum(dataset)
          //            .attr("class", "area")
          //            .attr("d", area);

                  svg.append("path")
                      .datum(dataset)
                      .attr("class", "line")
                      .attr("d", line);

                  svg.append("g")
                      .attr("transform", "translate(0,"+ (h - padding) + ")")
                      .call(xAxis)
              
                  svg.append("g")
                      .attr("class", "axis")
                      .attr("transform", "translate("+ padding + ",0)")
                      .call(yAxis);

          //        svg.append("line")
          //            .attr("class", "line halfMilMark")
          //            .attr("x1", padding)
          //            .attr("y1", yScale(500000))
          //            .attr("x2", w)
          //            .attr("y2", yScale(500000));
//
          //        svg.append("text")
          //            .attr("class", "halfMilLabel")
          //            .attr("x", padding + 10)
          //            .attr("y", yScale(500000) - 7)
          //            .text("Half a million unemployed")
          //            .attr("fill", "red");

          return svg;

      }
      d3.csv("processed_data.csv", function(d){

        return {

            death: +d.Deaths,
            week: +d.Week

        };

    }).then(function(data){

        dataset = data;
        console.table(dataset, ["Week", "Deaths"]);
        lineChar(dataset);
    })
      

    

}


function displayVisualization(visualizationType, chartData) {
  var map = document.getElementById('dot-plot');
  map.innerHTML = "";

  switch (visualizationType) {
    case 'line graph':
      lineChart(chartData, function(svg) {
        map.innerHTML = svg; // Set innerHTML after SVG is ready
      });
      break;
    case 'choropleth':
      map.innerHTML = '<h2>Choropleth Visualization</h2>';
      PieChart();
      break;
    case 'bubble':
      map.innerHTML = '<h2>Bubble Visualization</h2>';
      GraphChart();
      break;
  }
}