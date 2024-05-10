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

              var xPosition = parseFloat(d3.select(this).attr("x")) + xScale.bandwidth() / 2;
              var yPosition = parseFloat(d3.select(this).attr("y")) + 14;
              

              svg.append("text")
                  .attr("id", "tooltip")
                  .attr("x", xPosition)
                  .attr("y", yPosition)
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
    exportData2(selectedCountries);
    console.log(selectedCountries);
    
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
              //week: d.properties.week,
              //value1: d.properties.value1
            };
            selectedCountries.push(countryData);
          }
        });
      return selectedCountries;
    }

function exportData2(countryData) {
  var chartData = countryData;
  ColumnChart(chartData);
}



//___________________________________________________________//
//Visualization Function//

function ColumnChart(chartData) { 
  console.log("Country Name:", chartData.name);
  // Your column chart drawing code goes here
}
