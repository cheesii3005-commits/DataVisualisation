// global var
var type = "bar"


function handleHoverEffect(element, hoverFill, oriFill){
  //pre-append the title element
  element.append("title")
      .attr("fill", "transparent")
      .text(function(d){
          return "Death number: " + (d.Deaths === '' ? "Missing" : d.Deaths);
      });

  element
      .on("mouseover", function(event, d){
        d3.select(this)
            .transition()
            .duration(50)
            .ease(d3.easeCubicInOut)
            .attr("fill", hoverFill);

        element.append("text")
            .attr("id", "tooltip")
            .attr("text-anchor", "middle")
            .attr("font-family", "sans-serif")
            .attr("font-size", "11px")
            .attr("font-weight", "bold")
            .attr("fill", "black")
            .attr("z-index", "10")
            .text(d.Deaths)
      })
      .on("mouseout", function(event, d){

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


//Debug1
function MapChart(sliderValue){
  var sliderValue = sliderValue;
  var width = 500;
  var height = 450;


  var hoverFill = "orange"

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

               d3.csv("processed_data.csv")
               .then(function(data) {    
            var filteredData = data.filter(function(d) 
            {
              return d.Week == sliderValue;
            });

            d3.json("place.json")
             .then(function(json) {

               // merge data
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

              var color = d3.scaleQuantize()
              .range(["#feebe2",  // lightest color
                      "#fcc5c0",
                      "#fa9fb5",
                      "#f070a6",
                      "#e64c8c",
                      "#ce2369",
                      "#b71d4f",
                      "#9f1636",
                      "#de2730"   // darkest color
              ])
              .domain([
                d3.min(filteredData.filter(function(d) { return d.Deaths !== ''; }), function(d) { 
                  return +d.Deaths; 
                }),
                d3.max(filteredData.filter(function(d) { return d.Deaths !== ''; }), function(d) { 
                  return +d.Deaths; 
                })
              ]);
            

            // Note: Just found out that this is not working yet, need to be the sum of every data
            // Look at Australia
            function oriFill(d) {
              var value = d.properties ? d.properties.deaths : undefined; // Handle missing properties
              if (value !== undefined) {
                if (value === 0) {
                  return "#fff"; // white for 0
                } else if (value === '') {
                  return "#aaa"; // default color for empty string
                } else {
                  return color(value);
                }
              } else {
                return "#ccc";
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
                .on("click", clickFunction)
                .on("mouseover", function(event, d) {
                  if (d.properties.selected) return; 
                  d3.select(this).transition()
                                  .duration(50)
                                  .ease(d3.easeCubicInOut)
                                  .attr("fill", hoverFill);
                })
                .on("mouseout", function(event, d) {
                  if (d.properties.selected) return; 
                  d3.select(this).transition()
                                  .duration(250)
                                  .ease(d3.easeCubicInOut)
                                  .attr("fill", function(d){
                                    return oriFill(d)
                                  });
                });
              });
            }); 
            
  //Debug2    
  var clickFunction = function(event, d) {

    var selected = !d.properties.selected;
    d.properties.selected = selected;
  
    d3.select(this)
      .attr("fill", function(d) {
        return selected ? "#FF69B4" : "orange";
      });
  
    var selectedCountries = getSelectedCountries();
  
    if (selected) {
      // clear the chart area before redrawing
      d3.select("#dot-plot").selectAll("*").remove();
      showChart(selectedCountries, type);
    } else {
      // country is being deselected (selected is false)
    }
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

  if(selectedCountries){
    d3.select("#dot-plot").selectAll("*").remove();
    type = "bar"
    showChart(selectedCountries, type);
  } else {
    console.log("No countries selected");
  }
}

function callArea(event, d) {
  
  var selectedCountries = getSelectedCountries();

  if(selectedCountries){
    d3.select("#dot-plot").selectAll("*").remove();
    type = "area"
    showChart(selectedCountries, type);
  } else {
    console.log("No countries selected");
  }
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
            name: d.properties.sovereignt,
          };
          selectedCountries.push(countryData);
        }
      }
    });

  var filDat = [];
  return d3.csv("processed_data.csv").then(function(data) {
    data.forEach(function(d) {
      for (var i = 0; i < selectedCountries.length; i++) {
        if (d.Country === selectedCountries[i].name) {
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

function BarChart(data) {

  var svg = d3.select("#dot-plot");
  var w = parseInt(svg.style('width'));
  var h = parseInt(svg.style('height'));
  var padding = 40;

  var hoverFill = "orange";

  data.then(function(filteredData) {

    var colorScale = d3.scaleLinear()
      .domain([
        d3.min(filteredData, function(d) { return d.Deaths !== '' ? parseFloat(d.Deaths) : Infinity; }), 
        d3.max(filteredData, function(d) { return parseFloat(d.Deaths); })
      ])
      .range(["#00098a", "#2694de"]); // dark to light

    console.log(filteredData); 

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
      .domain([0, d3.max(filteredData, function(d) { return parseFloat(d.Deaths); })])
      .range([h - padding, padding]);

    var yAxis = d3.axisLeft()
      .ticks(10)
      .scale(yScale);

    svg.selectAll(".bar")
      .data(filteredData)
      .enter()
      .append("rect")
        .attr("class", "bar")
        .attr("x", function(d) { return xScale(d.Week); }) 
        .attr("y", h - padding)  // Initial y at bottom
        .attr("width", xScale.bandwidth())
        .attr("fill", function(d) { return d.Deaths === '' ? "gray" : colorScale(d.Deaths); })
        .transition()
        .duration(1000)
        .ease(d3.easeCubicInOut)
        .attr("opacity", function(d) { return d.Deaths === '' ? 0.5 : 1})
        .attr("y", function(d) { return yScale(d.Deaths === '' ? d3.max(filteredData, function(d) { return parseFloat(d.Deaths); }) : d.Deaths); }) 
        .attr("height", function(d) { return d.Deaths === '' ? h - padding - yScale(d3.max(filteredData, function(d) { return parseFloat(d.Deaths); })) : h - padding - yScale(d.Deaths); })
        .on('end', function(d) {
          d3.select(this).call(handleHoverEffect, hoverFill, function(d) { return d.Deaths === '' ? "gray" : colorScale(d.Deaths); });
        });

    svg.append("g")
      .attr("class", "axis")
      .attr("transform", "translate(0,"+ (h - padding) + ")")
      .call(xAxis);

    svg.append("g")
      .attr("class", "axis")
      .attr("transform", "translate("+ padding + ",0)")
      .call(yAxis);
  });
}

function AreaChart(data) {

  var svg = d3.select("#dot-plot");
  var w = parseInt(svg.style('width'));
  var h = parseInt(svg.style('height'));
  var padding = 30;
  var duration = 500;


  //try to work on this tmr (can ask ai how to get hover position from mouse)
  //reference: https://d3-graph-gallery.com/graph/line_cursor.html
  var bisect = d3.bisector(function(d) { return d.Week; }).left;

  data.then(function(filteredData) {

    console.log(filteredData); 

    svg = svg.append("svg")
      .attr("width", w)
      .attr("height", h);

    var defs = svg.append("defs");

    var defs = svg.append("defs");

    var focus = svg
    .append('g')
    .append('circle')
      .style("fill", "purple")
      //.style("z-index", 100)
      .attr('r', 8.5)
      .style("opacity", 0)

  //Create the text that travels along the curve of chart
    var focusText = svg
      .append('g')
      .append('text')
        .style("opacity", 0)
        .attr("text-anchor", "left")
        .attr("alignment-baseline", "middle")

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


    xScale = d3.scaleLinear()
      .domain([1, 55])
      .range([padding, w - padding])

    var xAxis = d3.axisBottom()
      .ticks(10)
      .scale(xScale);

    yScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, function(d) { return parseFloat(d.Deaths); })])
      .range([h - padding, padding]);

    var yAxis = d3.axisLeft()
      .ticks(10)
      .scale(yScale);

    var line = d3.line()
      .x(function(d) { return xScale(d.Week); })
      .y(function(d) { return yScale(d.Deaths); });

    var area = d3.area()
      .defined(function(d) { return d.Deaths !== undefined; })
      .x(function(d) { return xScale(d.Week); })
      .y0(function() { return yScale.range()[0]; })
      .y1(function(d) { return yScale(d.Deaths); });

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
          .attr("height", 0)
          .style("opacity", 0)
          .transition()
          .duration(duration) 
          .ease(d3.easeCubicIn) 
          .style("opacity", 0.3);


    svg.append("g")
      .attr("transform", "translate(0,"+ (h - padding) + ")")
      .call(xAxis)

    svg.append("g")
      .attr("class", "axis")
      .attr("transform", "translate("+ padding + ",0)")
      .call(yAxis);

    svg
      .append('rect')
      .style("fill", "none")
      .style("pointer-events", "all")
      .attr('width', w)
      .attr('height', h)
      .on('mouseover', mouseover)
      .on('mousemove', function(event) {
        var x0 = xScale.invert(d3.pointer(event)[0]);
        var i = bisect(filteredData, x0, 0);
        var selectedData = filteredData[i]; // Access data point using index
        console.log(selectedData)

        if(selectedData.Deaths !== "" && selectedData.Week !== undefined){
          focus
            .transition()
            .duration(50)
            .style("fill", function() { 
              var deathRange = d3.extent(filteredData, function(d) { return parseFloat(d.Deaths); });  //extent = min max value

              var deathRatio = (selectedData.Deaths - deathRange[0]) / (deathRange[1] - deathRange[0]); 

              var blueValue = Math.round(deathRatio * 255); 
              
              return "rgb(0, 0, " + blueValue + ")"; 
            })
            .attr("cx", xScale(selectedData.Week)) 
            .attr("cy", yScale(selectedData.Deaths)); 
          focusText
            .html("Week: " + selectedData.Week + " - Deaths: " + selectedData.Deaths)
            .transition()
            .duration(50)
            .attr("fill", "black")
            .attr("x", xScale(selectedData.Week) + 15)
            .attr("y", yScale(selectedData.Deaths));
        } else if (selectedData.Week === undefined) {
          focusText
            .html("Week out of range")
        } else if (selectedData.Deaths === "" || selectedData.Deaths === undefined) {
          focus
            .transition()
            .duration(40)
            .style("fill", "grey")
            .attr("cx", xScale(selectedData.Week)) 
            .attr("cy", yScale(selectedData.Deaths)); 
          focusText
            .html("Week: " + selectedData.Week + " - Deaths: Missing")
            .transition()
            .duration(40)
            .attr("fill", "grey")
            .attr("x", xScale(selectedData.Week) + 15)
            .attr("y", yScale(selectedData.Deaths));
        }
      })
      .on('mouseout', mouseout);
  
  
    // What happens when the mouse move -> show the annotations at the right positions.
    function mouseover() {
      focus.style("opacity", 0.8)
      focusText.style("opacity",1)
    }
  
    function mouseout() {
      focus.style("opacity", 0)
      focusText.style("opacity", 0)
    }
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