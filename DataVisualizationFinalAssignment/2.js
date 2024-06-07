// global var
var type = "bar"


function handleMapHoverEffect(element, hoverFill, oriFill, countriesInCSV){
    var tooltip = d3.select("#tooltip");
    element
        .on("mouseover", function(event, d){
          //1***If */
          if (!countriesInCSV.includes(d.properties.admin.toLowerCase().trim()) || !countriesInCSV.includes(d.properties.sovereignt.toLowerCase().trim())) return;

            d3.selectAll("path")
                .transition()
                .duration(100)
                .ease(d3.easeCubicInOut)
                .style("opacity", .5);

            d3.select(this)
                .transition()
                .duration(0)
                .style("opacity", 2)
                .style("stroke", "white")
                .style("stroke-width", "0.7px");

            // Set tooltip content and position
            tooltip.transition()
                .duration(100)
                .style("opacity", .9);
            tooltip.html("Country: " + d.properties.admin + "<br/>" + "Death number: " + (d.properties.deaths === '' ? "Missing" : d.properties.deaths))
                .style("left", (event.pageX + 5) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mousemove", function(event) {
            // Move the tooltip with the mouse
            tooltip
              .style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 20) + "px");
          })
        .on("mouseout", function(event, d){

          //2***If */
          if (!countriesInCSV.includes(d.properties.admin.toLowerCase().trim()) || !countriesInCSV.includes(d.properties.sovereignt.toLowerCase().trim())) return;
            d3.selectAll("path")
                .transition()
                .duration(100)
                .ease(d3.easeCubicInOut)
                .style("opacity", 1);

            d3.select(this)
              .style("stroke", d.properties.selected ? "#90ee90" : "none");
                

            // Hide tooltip
            tooltip.transition()
                .duration(100)
                .style("opacity", 0);
        });
}


function MapChart(sliderValue){
    var sliderValue = sliderValue;
    var width = 500;
    var height = 450;
    var hoverFill = "orange";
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

    var g = svg.append("g");

    // Define zoom behavior
    var zoom = d3.zoom()
        .scaleExtent([1, 10]) // Limit zoom level
        .on("zoom", function(event) {
            g.attr("transform", event.transform); // Apply transform to the group
        });

    // Apply zoom behavior to the SVG
    svg.call(zoom);

    d3.csv("processed_data.csv").then(function(data) {    
        var filteredData = data.filter(function(d) {
            return d.Week == sliderValue;
        });

      d3.csv("weekly-covid-deaths.csv") // Load the new dataset
      .then(function (weeklyDeathsData) {
        var supData = weeklyDeathsData.filter(function (d) {
          return d.Week == sliderValue;
        });

        //3***Filter Countries in CSV */
          var countriesInCSV = supData.map(function(d) {
            return d.Entity.toLowerCase().trim();
          });

          d3.json("place.json").then(function(json) {
            for (var k = 0; k < supData.length; k++){
              var Country = supData[k].Entity;
              var Week = parseFloat(supData[k].Week);
              var Deaths = parseFloat(supData[k].Weekly_Deaths);

              for (var i = 0; i < filteredData.length; i++) {
                  var Percentage_of_deaths = parseFloat(filteredData[i]["Percentage of deaths"]);

                  for (var j = 0; j < json.features.length; j++) {
                      var jsonCountry = json.features[j].properties.sovereignt;
                      var jsonAd = json.features[j].properties.admin
                      if (Country.toLowerCase().trim() == jsonCountry.toLowerCase().trim() || Country.toLowerCase().trim() == jsonAd.toLowerCase().trim()) {
                          json.features[j].properties.week = Week;
                          json.features[j].properties.deaths = Deaths;
                          json.features[j].properties.percentage_of_deaths = Percentage_of_deaths;
                          break;
                      }else{
                      }
                  }
              }
            }

              var color = d3.scaleQuantize()
              .range(["#feebe2", "#fcc5c0", "#fa9fb5", "#f070a6", "#e64c8c", "#ce2369", "#b71d4f", "#9f1636", "#de2730"])
              .domain([
                  d3.min(json.features.filter(function(d) { return (d.properties.deaths !== '' && d.properties.deaths >= 0); }), function(d) {
                      return +d.properties.deaths;
                  }),
                  d3.max(json.features.filter(function(d) { return (d.properties.deaths !== '' && d.properties.deaths >= 0); }), function(d) {
                      return +d.properties.deaths;
                  })
              ]);

              function oriFill(d) {
                  var matchingData = supData.find(function(f) {
                      return f.Entity.toLowerCase().trim() === d.properties.admin.toLowerCase().trim() || f.Entity.toLowerCase().trim() === d.properties.sovereignt.toLowerCase().trim();
                  });
                  return matchingData ? (matchingData.Weekly_Deaths !== 0 ? color(matchingData.Weekly_Deaths) : "white") : "#000";
              }

              var countries = g.selectAll("path")
                  .data(json.features)
                  .enter()
                  .append("path")
                  .attr("d", path)
                  .attr("fill", oriFill)
                  .attr("stroke", function(d) {
                    return d.properties.selected ? "#90ee90" : "none";
                  })
                  .attr("stroke-width", function(d) {
                      return d.properties.selected ? 2 : 0;
                  })
                  .on("click", function(event, d) {
                      if (countriesInCSV.includes(d.properties.sovereignt.toLowerCase().trim())) {
                          clickFunction.call(this, event, d);
                      }
                  });

              var legendWidth = 300;
              var legendHeight = 20;
              
              var canvas = d3.select("#map-container")
                              .append("canvas")
                              .attr("width", legendWidth)
                              .attr("height", legendHeight)
                              .style("position", "absolute")
                              .style("bottom", "-340vh")
                              .style("right", "12vh")
                              .style("z-index", 50)
                              .node();
              
              var context = canvas.getContext("2d");
              
              // Create a gradient for the legend
              var gradient = context.createLinearGradient(0, 0, legendWidth, 0);
              color.range().forEach(function(d, i) {
                gradient.addColorStop(i / (color.range().length - 1), d);
              });
              
              // Fill the canvas with the gradient
              context.fillStyle = gradient;
              context.fillRect(0, 0, legendWidth, legendHeight);
              
              // Append a scale to the legend
              var legendScale = d3.scaleLinear()
                .range([0, legendWidth])
                .domain(color.domain());
              
              var legendAxis = d3.axisBottom(legendScale)
                .ticks(5); // Adjust the number of ticks to your preference
              
              // Create an SVG to hold the legend axis
              var legendSvg = d3.select("#map-container")
                .append("svg")
                .attr("width", legendWidth)
                .attr("height", 40) // Adjust height to give space for axis labels
                .style("position", "absolute")
                .style("bottom", "-342.6vh")
                .style("right", "12vh")
                .style("z-index", 50);
              
              // Add the legend axis to the SVG
              legendSvg.append("g")
                .attr("class", "legend axis")
                .attr("transform", "translate(0,20)") // Position the axis below the canvas
                .call(legendAxis);
              
              // Apply hover effect with tooltip
              //5.*** */
              handleMapHoverEffect(countries, hoverFill, oriFill, countriesInCSV);
        });
    });
});

  var clickFunction = function(event, d) { 
    var selected = !d.properties.selected;
    d.properties.selected = selected;
    d3.select(this)
    .attr("stroke", d.properties.selected ? "#d1ffbd" : "none")
    .attr("stroke-width", d.properties.selected ? 2 : 0);
    
    var selectedCountries = getSelectedCountries();
        d3.select("#dot-plot").selectAll("*").remove();
        showChart(selectedCountries, type);
    
  };

}

function showChart(selectedCountries, chartType) {

  // Clear the chart area before redrawing
  d3.select("#dot-plot").selectAll("*").remove();

  chartType = type

  // Call the appropriate chart function based on chartType
  switch (chartType) {
    case "bar":
      BarChart(selectedCountries);
      break;
    case "area":
      AreaChart(selectedCountries);
      break;
    // Add additional cases for other chart types
    default:
      console.log("Unsupported chart type:", chartType);
      break;
  }
}


function callBar(event, d) {
  
  var selectedCountries = getSelectedCountries();

    d3.select("#dot-plot").selectAll("*").remove();
    type = "bar"
    showChart(selectedCountries, type);
    console.log(selectedCountries.length)

  if (selectedCountries.length === undefined) { //doesn't work
    console.log("0");
    d3.selectAll(".axis").remove();
  }
}

function callArea(event, d) {
  
  var selectedCountries = getSelectedCountries();

    d3.select("#dot-plot").selectAll("*").remove();
    d3.select(".domain").remove();
    type = "area"
    showChart(selectedCountries, type);
}

//___________________________________________________________//
//Data Creation//

//Debug7
function getSelectedCountries() {
  var selectedCountries = [];
  d3.selectAll("path")
    .each(function(d) {
      // Check if d is not null (valid data point)
      if (d !== null) {
        if (d.properties && d.properties.selected) {
          var countryData = {
            ad: d.properties.admin,
            name: d.properties.sovereignt
          };
          selectedCountries.push(countryData);
        }
      }
    });

  var filDat = [];
  return d3.csv("weekly-covid-deaths.csv").then(function(data) {
    data.forEach(function(d) {
      for (var i = 0; i < selectedCountries.length; i++) {
        if (d.Entity === selectedCountries[i].name || d.Entity === selectedCountries[i].ad) {
          filDat.push(d);
          break; // Exit the loop if a match is found
        }
      }
    });
    return filDat;
  });
}



function exportData2(countryData) {
  var chartData = countryData;
  lineChart(chartData);
}

//___________________________________________________________//
//Visualization Function//


function handleHoverEffect(element, hoverFill, oriFill){
  //pre-append the title element
  var tooltip = d3.select("#tooltip");

  element
      .on("mouseover", function(event, d){
        d3.select(this)
            .transition()
            .duration(50)
            .ease(d3.easeCubicInOut)
            .attr("fill", hoverFill);

        tooltip.transition()
            .duration(100)
            .style("opacity", .9);
        tooltip.html("Death number: " + (d.Weekly_Deaths === '' ? "Missing" : d.Weekly_Deaths))
            .style("left", (event.pageX + 5) + "px")
            .style("top", (event.pageY - 28) + "px");
      })
      .on("mousemove", function(event) {
        // Move the tooltip with the mouse
        tooltip
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 20) + "px");
      })
      .on("mouseout", function(event, d){

        d3.select(this)
            .transition()
            .duration(250)
            .ease(d3.easeCubicInOut)
            .attr("fill", function(d){
              return oriFill(d)
            });

        tooltip.transition()
            .duration(100)
            .style("opacity", 0);

      });
}


function BarChart(data) {
  console.log(data)

  var svg = d3.select("#dot-plot");
  var w = parseInt(svg.style('width'));
  var h = parseInt(svg.style('height'));
  var padding = 40;

  var hoverFill = "orange";

  data.then(function(filteredData) {


    var groupedData = Array.from(d3.group(filteredData, d => d.Week), ([key, value]) => ({
      Week: key,
      ...Object.fromEntries(value.map(d => [d.Entity, +d.Weekly_Deaths]))
    }));

    var entities = new Set(filteredData.map(function(d) { return d.Entity; }));

    console.log(groupedData)

    // Check if there are multiple unique entities
    var hasMultipleEntities = entities.size > 1;

    var colorScale = d3.scaleLinear()
      .domain([
        d3.min(filteredData, function(d) { return d.Weekly_Deaths !== '' ? parseFloat(d.Weekly_Deaths) : Infinity; }), 
        d3.max(filteredData, function(d) { return parseFloat(d.Weekly_Deaths); })
      ])
      .range(["#00098a", "#2694de"]); // dark to light

    svg = svg.append("svg")
      .attr("class", "chart")
      .attr("width", w)
      .attr("height", h);

    xScale = d3.scaleBand()
      .domain(filteredData.map(function(d) { return d.Week; }))
      .range([padding, w - padding])
      .padding(0.1);

    var xAxis = d3.axisBottom()
      .ticks(11)
      .scale(xScale);

    yScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, function(d) { return parseFloat(d.Weekly_Deaths); })])
      .range([h - padding, padding]);

    var yAxis = d3.axisLeft()
      .ticks(10)
      .scale(yScale);

    svg.append("text")
      .attr("class", "x label")
      .attr("text-anchor", "end")
      .attr("fill", "#e00070")
      .attr("x", (w)/2)
      .attr("y", h - 6)
      .text("Weeks");
    
    svg.append("text")
      .attr("class", "y label")
      .attr("text-anchor", "end")
      .style("fill", "#e00070")
      .attr("x", -(h/2)+padding)
      .attr("y", 0)
      .attr("dy", ".75em")
      .attr("transform", "rotate(-90)")
      .text("Weekly Deaths");
    

      if(hasMultipleEntities){

        var tooltip = d3.select("#tooltip");

        var mouseover = function(event, d) {
        var subgroupName = d3.select(this.parentNode).datum().key; // This was the tricky part
        var subgroupValue = parseFloat(d.subgroupName);

        d3.selectAll(".stacked")
          .transition()
          .duration(100)
          .style("opacity", 0.2)

        d3.selectAll("."+subgroupName)
          .transition()
          .duration(100)
          .ease(d3.easeCubicInOut)
          .style("opacity", 1)

            tooltip.transition()
                    .duration(100)
                    .style("opacity", .9);
            tooltip.html("Death number: " + (d[1] - d[0] === '' ? "Missing" : d[1] - d[0]) + "<br/>Stacked Value: " + d[1])  
                    .style("left", (event.pageX + 5) + "px")
                    .style("top", (event.pageY - 28) + "px");
        }
      
        // When user do not hover anymore
        var mouseleave = function(d) {
          // Back to normal opacity: 0.8
          d3.selectAll(".stacked")
            .transition()
            .duration(100)
            .ease(d3.easeCubicInOut)
            .style("opacity", 1)

          tooltip.transition()
            .duration(100)
            .style("opacity", 0);
        }

        colorScale = d3.scaleOrdinal(d3.schemeTableau10);

        var keys = Array.from(entities);

        // Use the transformed 'groupedData' for the stacked bar chart
        var stack = d3.stack().keys(keys);
        var series = stack(groupedData);

        console.log(series)

        xScale = d3.scaleBand()
                    .domain(groupedData.map(function(d) { return d.Week; }))
                    .range([padding, w - padding])
                    .padding(0.1);

        var maxStackValue = d3.max(series, function(layer) {
          return d3.max(layer, function(d) {
            return d[1];
          });
        });
      
        yScale.domain([0, maxStackValue]);

        var groups = svg.selectAll("g")
                        .data(series)
                        .enter()
                        .append("g")
                        .attr("class", function(d) { return "stack " + d.key; })
                        .style("fill", function(d, i) {
                            return colorScale(i)
                        });

                        var rects = groups.selectAll("rect")
                        .data(function(d) { return d; })
                        .enter()
                        .append("rect")
                        .attr("class", function(d) { return "stacked " + this.parentNode.__data__.key; })
                        .attr("opacity", 0)
                        .attr("x", function(d) { return xScale(d.data.Week); })
                        .attr("y", function(d) { return yScale(d[1]); })
                        .attr("height", function(d) { return yScale(d[0]) - yScale(d[1]); })
                        .attr("width", xScale.bandwidth())
                        .on("mouseover", mouseover)
                        .on("mousemove", function(event) {
                          tooltip
                            .style("left", (event.pageX + 10) + "px")
                            .style("top", (event.pageY - 20) + "px");
                        })
                        .on("mouseleave", mouseleave)
                        .on("click", function(event, d) {
                          var userAgent = window.navigator.userAgent;
                          var keywords = d.Entity + " COVID-19 " + d.Day;
                          var searchUrl = "https://www.google.com/search?q=" + encodeURIComponent(keywords);
                    
                            if (userAgent.includes("Chrome")) {
                              window.open(searchUrl, "_blank");
                            } else {
                              window.location.href = searchUrl;
                            }
                          })
                        .transition()
                        .duration(500)
                        .ease(d3.easeCubicInOut)
                        .attr("opacity", 1);      

        var legend = svg.selectAll(".legend")
                          .data(keys) // Use 'keys' which contains the entity names
                          .enter()
                          .append("g")
                          .attr("class", "legend")
                          .attr("transform", function(d, i) { return "translate(0," + i * 20 + ")"; });
                        
        legend.append("rect")
              .attr("x", w - padding*2)
              .attr("y", padding - 9)
              .attr("width", 18)
              .attr("height", 18)
              .style("fill", function(d, i) { return colorScale(i); }); 
                        
        legend.append("text")
              .attr("x", w - padding*6)
              .attr("y", padding)
              .style("fill", function(d, i){ return colorScale(i)})
              .attr("dy", ".35em")
              .style("text-anchor", "start")
              .text(function(d) { return d; }); 
                        
      } else {
        
        var bars = svg.selectAll(".bar")
                      .data(filteredData)
                      .enter()
                      .append("rect")
                      .attr("class", "bar")
                      .attr("x", function(d) { return xScale(d.Week); }) 
                      .attr("y", h - padding) // Initial y at bottom
                      .attr("width", xScale.bandwidth())
                      .attr("fill", function(d) { return d.Weekly_Deaths === '' ? "gray" : colorScale(d.Weekly_Deaths); });

        bars.transition()
          .duration(1000)
          .ease(d3.easeCubicInOut)
          .attr("opacity", function(d) { return d.Weekly_Deaths === '' ? 0.5 : 1})
          .attr("y", function(d) { return yScale(d.Weekly_Deaths); }) 
          .attr("height", function(d) { return h - padding - yScale(d.Weekly_Deaths); })
          .on('end', function(d) {
            d3.select(this).call(handleHoverEffect, hoverFill, function(d) { return d.Weekly_Deaths === '' ? "gray" : colorScale(d.Weekly_Deaths); });
          })
          
          
        bars.on("click", function(event, d) {
          var userAgent = window.navigator.userAgent;
          var keywords = d.Entity + " COVID-19 " + d.Day;
          var searchUrl = "https://www.google.com/search?q=" + encodeURIComponent(keywords);

            if (userAgent.includes("Chrome")) {
              window.open(searchUrl, "_blank");
            } else {
              window.location.href = searchUrl;
            }
          });               

      }

    
    svg.append("g")
      .attr("class", "xAxis")
      .attr("transform", "translate(0,"+ (h - padding) + ")")
      .call(xAxis);

    svg.append("g")
      .attr("class", "yAxis")
      .attr("transform", "translate("+ padding + ",0)")
      .call(yAxis);
  })
}

function AreaChart(data) {

  console.log(data)

  var svg = d3.select("#dot-plot");
  var w = parseInt(svg.style('width'));
  var h = parseInt(svg.style('height'));
  var padding = 40;
  var duration = 500;

  var parseDate = d3.timeParse("%d/%m/%Y");
  data.then(function(filteredData) {

    var filteredData = filteredData.filter(function(d) {
      var date = parseDate(d.Day);
      return date.getDay() === 0;
    });

    filteredData.forEach(function(d) {
      d.Day = parseDate(d.Day);
    });
    filteredData.sort(function(a, b) { return a.Day - b.Day; }); 

    var entities = new Set(filteredData.map(function(d) { return d.Entity; }));

    var groupedData = Array.from(d3.group(filteredData, d => d.Entity));

    var hasMultipleEntities = entities.size > 1;
    
    var colorScale = d3.scaleLinear()
    .domain([0, d3.max(filteredData, function(d) { return d.Weekly_Deaths; })])
    .range(["aqua", "darkblue"]);

    var idleTimeout
    
    function idled() { idleTimeout = null; }

    var svg = d3.select("#dot-plot svg");
    if (svg.empty()) {
      svg = d3.select("#dot-plot").append("svg")
        .attr("width", w)
        .attr("height", h)
        .append("g")
    }

    var defs = svg.append("defs");

    var gradient = defs.append("linearGradient")
      .attr("id", "lineGradient")
      .attr("x1", "0%")
      .attr("y1", "100%")
      .attr("x2", "0%")
      .attr("y2", "0%");

    gradient.append("stop")
      .attr("offset", "0%")
      .attr("style", "stop-color: #f53beb;");

    gradient.append("stop")
      .attr("offset", "100%")
      .attr("style", "stop-color: #4318a8;");

    var gradient = defs.append("linearGradient")
      .attr("id", "areaGradient")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");

    gradient.append("stop")
      .attr("offset", "0%")
      .attr("style", "stop-color: rgba(81, 17, 128, 0.2);"); 

    gradient.append("stop")
      .attr("offset", "100%")
      .attr("style", "stop-color: #84c8f5;"); 


    xScale = d3.scaleTime()
      .domain(d3.extent(filteredData, function(d) { return d.Day; })) 
      .range([padding, w - padding]);
    

    var xAxis = d3.axisBottom()
      .ticks(12)
      .scale(xScale);

    yScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, function(d) { return parseFloat(d.Weekly_Deaths); })])
      .range([h - padding, padding]);

    var yAxis = d3.axisLeft()
      .ticks(10)
      .scale(yScale);

    svg.append("text")
      .attr("class", "x label")
      .attr("text-anchor", "end")
      .attr("fill", "#e00070")
      .attr("x", (w)/2)
      .attr("y", h - 6)
      .text("Weeks");
    
    svg.append("text")
      .attr("class", "y label")
      .attr("text-anchor", "end")
      .style("fill", "#e00070")
      .attr("x", -(h/2)+padding)
      .attr("y", 0)
      .attr("dy", ".75em")
      .attr("transform", "rotate(-90)")
      .text("Weekly Deaths");

    var clip = defs.append("svg:clipPath")
      .attr("id", "clip")
      .append("svg:rect")
      .attr("width", w - padding)
      .attr("height", h - padding)
      .attr("x", 0)
      .attr("y", 0);

    var brushGroup = svg.select(".brush");
    if (brushGroup.empty()) {
      brushGroup = svg.append("g")
        .attr("class", "brush");
      }

    var brush = d3.brushX()
      .extent([[0, 0], [w - padding, h + padding]])
      .on("end", updateChart);

    var line = d3.line()
                  .x(function(d) { return xScale(d.Day); })
                  .y(function(d) { return yScale(d.Weekly_Deaths); });

    var area = d3.area()
                  .defined(function(d) { return d.Weekly_Deaths !== undefined; })
                  .x(function(d) { return xScale(d.Day); })
                  .y0(function() { return yScale.range()[0]; })
                  .y1(function(d) { return yScale(d.Weekly_Deaths); });

    var tooltip = d3.select("#tooltip");

    console.log(groupedData)

    svg.selectAll(".line").remove();
    svg.selectAll(".area").remove();
    svg.selectAll(".dot").remove();

    if (hasMultipleEntities) {

      var entityColorScale = d3.scaleOrdinal()
                                .domain(Array.from(entities))
                                .range(d3.schemeTableau10); 

      groupedData.forEach(function(group) {
        var entityName = group[0];
        var entityData = group[1];
      
        var line = d3.line()
                      .x(function(d) { return xScale(d.Day); })
                      .y(function(d) { return yScale(d.Weekly_Deaths); });
      
        svg.append("path")
          .datum(entityData)
          .attr("class", "line")
          .attr("d", line)
          .attr("stroke", function() { return entityColorScale(entityName); })
          .style("fill", "none")
          .style("opacity", 0)
          .transition()
          .delay(duration)
          .duration(duration)
          .ease(d3.easeCubicIn)
          .style("opacity", 1);

        svg.selectAll(".line")
          .join("path")

        var focusGroup = svg.append('g')
                            .attr("class", "focus-group-" + entityName)
                            .style("display", "none");

        focusGroup.append('circle')
                  .attr("class", "focus-circle-" + entityName)
                  .style("fill", function() { return entityColorScale(entityName); })
                  .attr("stroke", "none")
                  .attr('r', 9)
                  .style("opacity", 0.7);

        svg.selectAll(".dot-" + entityName)
          .data(entityData)
          .enter()
          .append("circle")
          .attr("class", "dot dot-" + entityName)
          .attr("cx", function(d) { return xScale(d.Day); })
          .attr("cy", function(d) { return yScale(d.Weekly_Deaths); })
          .attr("r", 3)
          .attr("fill", function() { return entityColorScale(entityName); })
          .attr("opacity", 0)
          .on('mousemove', mousemove)
          .on('mouseout', mouseout);

        var tooltipGroup = svg.append('g')
                            .attr("class", "tooltip-group-" + entityName)
                            .style("display", "none");

        tooltipGroup.append('text')
                    .attr("class", "tooltip-text-" + entityName)
                    .style("fill", function() { return entityColorScale(entityName); })
                    .style("opacity", 3)
                    .attr("x", 15)
                    .attr("y", -15)
                    .attr("dy", "0.2em");

    var legend = svg.selectAll(".legend")
    .data(entityColorScale.domain())
    .enter().append("g")
    .attr("class", "legend")
    .attr("transform", function(d, i) { return "translate(0," + i * 20 + ")"; });

    legend.append("circle")
          .attr("cx", w - padding * 2)
          .attr("cy", function(d, i) { return i + padding; })
          .attr("r", 7)
          .style("fill", entityColorScale); // Use the color scale for fill

    legend.append("text")
          .attr("x", w - padding * 6)
          .attr("y", function(d, i) { return i + padding; })
          .attr("dy", "0.35em") 
          .style("fill", entityColorScale)
          .style("text-anchor", "right")
          .text(function(d) { return d; });
      });
    } else {
      // If there's only one entity, draw a single line and area
      svg.append("path")
        .datum(filteredData)
        .attr("class", "line")
        .attr("d", line)
        .attr("stroke", "url(#lineGradient)")
        .style("opacity", 0)
        .transition()
        .delay(duration)
        .duration(duration)
        .ease(d3.easeCubicIn)
        .style("opacity", 1);

      svg.append("path")
        .datum(filteredData)
        .attr("class", "area")
        .attr("d", area)
        .attr("fill", "url(#areaGradient)")
        .style("opacity", 0)
        .transition()
        .duration(duration)
        .ease(d3.easeCubicIn)
        .style("opacity", 0.3);

      var focus = svg.append('g')
                      .append('circle')
                      .attr("class", "focus-circle")
                      .style("fill", "purple")
                      .attr("stroke", "none")
                      .attr('r', 9)
                      .style("opacity", 0)
          
      focus.style("display", null)
    }

    svg.append("g")
      .attr("class", "xAxis")
      .attr("transform", "translate(0,"+ (h - padding) + ")")
      .call(xAxis);

    svg.append("g")
      .attr("class", "yAxis")
      .attr("transform", "translate("+ padding + ",0)")
      .call(yAxis)
      .select(".domain").remove();

    svg.selectAll(".dot")
      .data(filteredData)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("cx", function(d) { return xScale(d.Day); })
      .attr("cy", function(d) { return yScale(d.Weekly_Deaths); })
      .attr("r", 3)
      .attr("fill", "purple")
      .attr("opacity", 0)
      .style("pointer-events", "all")
      .attr('width', w)
      .attr('height', h)

    brushGroup.call(brush)
    
    // Separate mouse event handlers for focus functionality
    function mousemove(event) {
      var x0 = xScale.invert(d3.pointer(event, this)[0]);
      groupedData.forEach(function(group) {
        var entityName = group[0];
        var entityData = group[1];
        var bisectDate = d3.bisector(function(d) { return d.Day; }).left;
        var i = bisectDate(entityData, x0, 1);
        var d0 = entityData[i - 1];
        var d1 = entityData[i];
        var d = x0 - d0.Day > d1.Day - x0 ? d1 : d0;
    
        
        if(hasMultipleEntities){
          var focusGroup = svg.select(".focus-group-" + entityName);
          focusGroup.style("display", null);
          focusGroup.select(".focus-circle-" + entityName)
                    .attr("cx", xScale(d.Day))
                    .attr("cy", yScale(d.Weekly_Deaths));

          var tooltipGroup = svg.select(".tooltip-group-" + entityName);
          tooltipGroup.style("display", null);
          tooltipGroup.select(".tooltip-text-" + entityName)
                      .style("z-index", 100)
                      .attr("transform", "translate(" + xScale(d.Day) + "," + yScale(d.Weekly_Deaths) + ")")
                      .html("Week: " + d.Week + " - Deaths: " + d.Weekly_Deaths);
                      
        } else {
          var i = bisectDate(filteredData, x0, 1);
          var d0 = filteredData[i - 1];
          var d1 = filteredData[i];
          var d = x0 - d0.Day > d1.Day - x0 ? d1 : d0;
      
          var focus = svg.select(".focus-circle");

          focus.style("display", null);
          focus.attr("cx", xScale(d.Day))
                .attr("cy", yScale(d.Weekly_Deaths));

          tooltip.html("Entity: " + entityName + "<br/>Week: " + d.Week + "<br/>Deaths: " + d.Weekly_Deaths)
                  .style("left", (event.pageX) + "px")
                  .style("top", (event.pageY - 28) + "px")
                  .style("opacity", .9)
                  .style("z-index", 100);
        }
      });
    }
    
    // Update the mouseout event handler to hide all focus circles
    function mouseout() {
      if(hasMultipleEntities){
        groupedData.forEach(function(group) {
          var entityName = group[0];
          svg.select(".focus-group-" + entityName).style("display", "none");
          svg.select(".tooltip-group-" + entityName).style("display", "none");
        })
      }else{
        focus.style("display", "none");
        tooltip.style("opacity", 0);
      }
    }

    // Define the bisector
    var bisectDate = d3.bisector(function(d) { return d.Day; }).left;


    svg.append('rect')
      .style("fill", "none")
      .attr('width', w)
      .attr('height', h)

    svg.selectAll("rect")
        .on('mouseover', function() {
          if (hasMultipleEntities) {
            groupedData.forEach(function(group) {
              var entityName = group[0];
              // Select and show the focus circle for each entity
              svg.select(".focus-group-" + entityName).style("opacity", .77);
            });
          } else {
            // Show the single focus circle
            focus.style("opacity", .77);
          }
        })
      .on('mousemove', mousemove)
      .on('mouseout', mouseout);

    // A function that update the chart for given boundaries
    function updateChart(event) {
      var selection = event.selection;
      if (!selection) {
        if (!idleTimeout) return idleTimeout = setTimeout(idled, 350);
        xScale.domain(d3.extent(filteredData, function(d) { return d.Day; }));
      } else {
        xScale.domain([ xScale.invert(selection[0]), xScale.invert(selection[1]) ]);
        svg.select(".brush").call(brush.move, null);
      }
  
      // Update the axis, line, area, and dot positions
      svg.select(".xAxis").transition().duration(1000).call(d3.axisBottom(xScale));

      svg.selectAll('.line')
      .transition()
      .duration(1000)
      .attr("d", line);

      if (hasMultipleEntities) {
        groupedData.forEach(function(group) {
          var entityName = group[0];
          var entityData = group[1];
    
          svg.selectAll(".dot-" + entityName)
            .data(entityData)
            .transition()
            .duration(1000)
            .attr("cx", function(d) { return xScale(d.Day); })
            .attr("cy", function(d) { return yScale(d.Weekly_Deaths); })
            .attr("opacity", .77);
        });
      } else {

      svg.select('.area')
          .transition()
          .duration(1000)
          .attr("d", area);

      svg.selectAll('.dot')
        .transition()
        .duration(1000)
        .attr("cx", function(d) { return xScale(d.Day); })
        .attr("cy", function(d) { return yScale(d.Weekly_Deaths); })  
        .attr("opacity", .77);
      }
    }

    // If user double click, reinitialize the chart
    svg.on("dblclick",function(){
      svg.selectAll('.dot')
        .transition()
        .duration(1000)
        .attr("cx", function(d) { return xScale(d.Day); })
        .attr("cy", function(d) { return yScale(d.Weekly_Deaths); })
        .attr("opacity", 0);
      xScale.domain(d3.extent(data, function(d) { return d.Day; }))
      svg.transition().call(d3.axisBottom(xScale))
      line
        .select('.line')
        .transition()
        .attr("d", d3.line()
          .x(function(d) { return x(d.Day) })
          .y(function(d) { return y(parseFloat(d.Weekly_Deaths)) })
        )
    });
  });
}


//___________________________________________________________//
//Interface Function//
function displayVisualization(visualizationType, chartData) {
  var map = document.getElementById('dot-plot');
  map.innerHTML = "";

  switch (visualizationType) {
    case 'line graph':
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
document.addEventListener("DOMContentLoaded", function() {
  const chartButtons = document.querySelectorAll('.chart-btn');
  chartButtons.forEach(button => {
    button.addEventListener('click', function() {
      chartButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');
    });
  });
});
