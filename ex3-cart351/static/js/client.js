/* PLEASE DO NOT CHANGE THIS FRAMEWORK ....
the get requests are all implemented and working ... 
so there is no need to alter ANY of the existing code: 
rather you just ADD your own ... */

window.onload = function () {
  document.querySelector("#queryChoice").selectedIndex = 0;
  //create once :)
  let description = document.querySelector("#Ex4_title");
  //array to hold the dataPoints
  let dataPoints = [];

  // /**** GeT THE DATA initially :: default view *******/
  // /*** no need to change this one  **/
  runQueryDefault("onload");

  /***** Get the data from drop down selection ****/
  let querySelectDropDown = document.querySelector("#queryChoice");

  querySelectDropDown.onchange = function () {
    console.log(this.value);
    let copyVal = this.value;
    console.log(copyVal);
    runQuery(copyVal);
  };

  /******************* RUN QUERY***************************  */
  async function runQuery(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);

      //reset the
      document.querySelector("#childOne").innerHTML = "";
      description.textContent = "";
      document.querySelector("#parent-wrapper").style.background =
        "rgba(51,102,255,.2)";

      switch (queryPath) {
        case "default": {
          displayAsDefault(resJSON);
          break;
        }
        case "one": {
          //sabine done
          displayInCirclularPattern(resJSON);
          break;
        }
        case "two": {
          //sabine done
          displayByGroups(resJSON, "weather", "eventName");
          break;
        }
        /***** TO DO FOR EXERCISE 4 *************************
         ** 1: Once you have implemented the mongodb query in server.py,
         ** you will receive it from the get request (THE FETCH HAS ALREADY BEEN IMPLEMENTED:: SEE ABOVE) 
         ** and will automatically will enter into the correct select case
         **  - based on the value that the user chose from the drop down list...)
         ** You need to design and call a custom display function FOR EACH query that you construct ...
         ** 4 queries - I want 4 UNIQUE display functions - you can use the ones I created
         ** as inspiration ONLY - DO NOT just copy and change colors ... experiment, explore, change ...
         ** you can create your own custom objects - but NO images, video or sound... (will get 0).
         ** bonus: if your visualizations(s) are interactive or animate.
         ****/
        case "three": {
          console.log("three")
          displayPositiveEmotions(resJSON);
          break;
        }
        case "four": {
          console.log("four")
          displayInCirclularPatternDynamic(resJSON);
          break;
        }

        case "five": {
          console.log("five")
          displayStarPattern(resJSON);
          // TODO
          break;
        }
        case "six": {
          displayNegativeEmotions(resJSON);
          break;
        }
        default: {
          console.log("default case");
          break;
        }
      } //switch
    } catch (err) {
      console.log(err);
    }
  }
  //will make a get request for the data ...

  /******************* RUN DEFAULT QUERY***************************  */
  async function runQueryDefault(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);
      displayAsDefault(resJSON);
    } catch (err) {
      console.log(err);
    }
  }
  /*******************DISPLAY AS GROUP****************************/

  function displayByGroups(resultObj, propOne, propTwo) {
    dataPoints = [];
    let finalHeight = 0;
    //order by WEATHER and Have the event names as the color  ....

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(51, 153, 102,1)";
    description.textContent = "BY WEATHER AND ALSO HAVE EVENT NAMES {COLOR}";
    description.style.color = "rgb(179, 230, 204)";

    let coloredEvents = {};
    let resultSet = resultObj.results;

    //reget
    let possibleEvents = resultObj.events;
    let possibleColors = [
      "rgb(198, 236, 217)",
      "rgb(179, 230, 204)",
      "rgb(159, 223, 190)",
      "rgb(140, 217, 177)",
      "rgb(121, 210, 164)",
      "rgb(102, 204, 151)",
      "rgb(83, 198, 138)",
      "rgb(64, 191, 125)",
      "rgb(255, 204, 179)",
      "rgb(255, 170, 128)",
      "rgb(255, 153, 102)",
      "rgb(255, 136, 77)",
      "rgb(255, 119, 51)",
      "rgb(255, 102, 26)",
      "rgb(255, 85, 0)",
      "rgb(230, 77, 0)",
      "rgb(204, 68, 0)",
    ];

    for (let i = 0; i < possibleColors.length; i++) {
      coloredEvents[possibleEvents[i]] = possibleColors[i];
    }

    let offsetX = 20;
    let offsetY = 150;
    // find the weather of the first one ...
    let currentGroup = resultSet[0][propOne];
    console.log(currentGroup);
    let xPos = offsetX;
    let yPos = offsetY;

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the EVENT ...
          coloredEvents[resultSet[i].event_name],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );

      /** check if we have changed group ***/
      if (resultSet[i][propOne] !== currentGroup) {
        //update
        currentGroup = resultSet[i][propOne];
        offsetX += 150;
        offsetY = 150;
        xPos = offsetX;
        yPos = offsetY;
      }
      // if not just keep on....
      else {
        if (i % 10 === 0 && i !== 0) {
          xPos = offsetX;
          yPos = yPos + 15;
        } else {
          xPos = xPos + 15;
        }
      } //end outer else

      dataPoints[i].update(xPos, yPos);
      finalHeight = yPos;
    } //for

    document.querySelector("#childOne").style.height = `${finalHeight + 20}px`;
  } //function

  /*****************DISPLAY IN CIRCUlAR PATTERN:: <ONE>******************************/
  function displayInCirclularPattern(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    //for circle drawing
    let angle = 0;
    let centerX = window.innerWidth / 2;
    let centerY = 350;

    let scalar = 300;
    let yHeight = Math.cos(angle) * scalar + centerY;

    let resultSet = resultOBj.results;
    let coloredMoods = {};

    let possibleMoods = resultOBj.moods;
    let possibleColors = [
      "rgba(0, 64, 255,.5)",
      "rgba(26, 83, 255,.5)",
      "rgba(51, 102, 255,.7)",
      "rgba(51, 102, 255,.4)",
      "rgba(77, 121,255,.6)",
      "rgba(102, 140, 255,.6)",
      "rgba(128, 159, 255,.4)",
      "rgba(153, 179, 255,.3)",
      "rgba(179, 198, 255,.6)",
      "rgba(204, 217, 255,.4)",
    ];

    for (let i = 0; i < possibleMoods.length; i++) {
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(0, 26, 102,1)";
    description.textContent = "BY AFTER MOOD";
    description.style.color = "rgba(0, 64, 255,.5)";

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the day ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );
      /*** circle drawing ***/
      xPos = Math.sin(angle) * scalar + centerX;
      yPos = Math.cos(angle) * scalar + centerY;
      angle += 0.13;

      if (angle > 2 * Math.PI) {
        angle = 0;
        scalar -= 20;
      }
      dataPoints[i].update(xPos, yPos);
    } //for

    document.querySelector("#childOne").style.height = `${yHeight}px`;
  } //function

  /*****************DISPLAY AS DEFAULT GRID :: AT ONLOAD ******************************/
  function displayAsDefault(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    const NUM_COLS = 50;
    const CELL_SIZE = 20;
    let coloredDays = {};
    let resultSet = resultOBj.results;
    possibleDays = resultOBj.days;
    /*
  1: get the array of days (the second entry in the resultOBj)
  2: for each possible day (7)  - create a key value pair -> day: color and put in the
  coloredDays object
  */
    console.log(possibleDays);
    let possibleColors = [
      "rgb(255, 102, 153)",
      "rgb(255, 77, 136)",
      "rgb(255, 51, 119)",
      "rgb(255, 26, 102)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
    ];

    for (let i = 0; i < possibleDays.length; i++) {
      coloredDays[possibleDays[i]] = possibleColors[i];
    }
/* for through each result
1: create a new MyDataPoint object and pass the properties from the db result entry to the object constructor
2: set the color using the coloredDays object associated with the resultSet[i].day
3:  put into the dataPoints array.
**/
    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(255,0,0,.4)";
    description.textContent = "DEfAULT CASE";
    description.style.color = "rgb(255, 0, 85)";

    //last  element is the helper array...
    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].evnet_name,
          //map to the day ...
          coloredDays[resultSet[i].day],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point"
        )
      );

      /** this code is rather brittle - but does the job for now .. draw a grid of data points ..
//*** drawing a grid ****/
      if (i % NUM_COLS === 0) {
        //reset x and inc y (go to next row)
        xPos = 0;
        yPos += CELL_SIZE;
      } else {
        //just move along in the column
        xPos += CELL_SIZE;
      }
      //update the position of the data point...
      dataPoints[i].update(xPos, yPos);
    } //for
    document.querySelector("#childOne").style.height = `${yPos + CELL_SIZE}px`;
  } //function

  /***********************************************/
};


/*****************DISPLAY IN STAR PATTERN:: <FIVE>******************************/
function displayStarPattern(resultObj) {
  const resultSet = resultObj.results; // get the array from the server response
  const container = document.querySelector("#childOne");
  const width = container.parentElement.clientWidth - container.offsetLeft;
  const size = Math.min(width, 600);
  const left = (width - size) / 2;
  const corners = [
    [50, 4], [61, 34], [94, 36], [69, 57], [77, 87],
    [50, 70], [23, 87], [31, 57], [6, 36], [39, 34],
  ];

  container.replaceChildren();
  container.style.height = `${size}px`;
  document.querySelector("#Ex4_title").textContent = "MONDAY OR TUESDAY";

  const star = document.createElement("div");
  Object.assign(star.style, {
    position: "absolute",
    top: "0",
    left: `${left}px`,
    width: `${size}px`,
    height: `${size}px`,
    background: "#173a91",
    clipPath: `polygon(${corners.map(([x, y]) => `${x}% ${y}%`).join(", ")})`,
  });
  container.appendChild(star);

  for (let i = 0; i < resultSet.length; i++) {
    const record = resultSet[i];
    const [x, y] = corners[i % corners.length]; // cycle through the star corners
    const spread = Math.sqrt((i + 0.5) / resultSet.length); // spread dots from the center outward

    const point = new myDataPoint(
      record.dataId,
      record.day,
      record.weather,
      record.start_mood,
      record.after_mood,
      record.after_mood_strength,
      record.event_affect_strength,
      record.event_name,
      "#c2d4ff",
      container,
      "point_two"
    );

    const xPos = left + size * (50 + (x - 50) * spread) / 100;
    const yPos = size * (50 + (y - 50) * spread) / 100;
    point.update(xPos - 5, yPos - 5); // center the 10px dot on its position
    point.container.classList.add("star-dot");
    point.container.title = `${record.event_name} · ${record.after_mood}`;
  }
}



/*****************DISPLAY POSITVIE EMOTIONS :: <THREE> ******************************/
/***************** DISPLAY POSITIVE EMOTIONS :: <THREE> ******************************/
function displayPositiveEmotions(resultObj) {
  const container = document.querySelector("#childOne");
  const description = document.querySelector("#Ex4_title");
  const { results, positive_moods } = resultObj;
  const NUM_COLS = 50;
  const CELL_SIZE = 20;
  const colors = [
    "#fef600ff", "#f5a91bff", "#f800c2ff", "#4dff00ff",
    "#f6ff00ff", "#ff0051ff", "#ff5e00ff",
  ];

  document.querySelector("#parent-wrapper").style.background = "rgba(0, 255, 242, 1)";
  description.textContent = "POSITIVE EMOTIONS";
  description.style.color = "rgba(255, 157, 0, 1)";

  const grid = document.createElement("div");
  grid.style.position = "absolute";
  grid.style.inset = "0";
  container.replaceChildren(grid);
  container.style.height = `${(Math.ceil(results.length / NUM_COLS) + 1) * CELL_SIZE}px`;

  const points = results.map((record, i) => {
    const color = colors[positive_moods.indexOf(record.after_mood)];

    const point = new myDataPoint(
      record.dataId,
      record.day,
      record.weather,
      record.start_mood,
      record.after_mood,
      record.after_mood_strength,
      record.event_affect_strength,
      record.event_name,
      color ?? "#ff6699",
      grid,
      "point"
    );

    const x = (i % NUM_COLS) * CELL_SIZE;
    const y = (Math.floor(i / NUM_COLS) + 1) * CELL_SIZE;
    point.update(x, y); // place the dot in the default grid
    point.container.style.transition = "transform 120ms ease-out";
    return point;
  });

  grid.addEventListener("pointermove", (event) => {
    const bounds = grid.getBoundingClientRect();
    const mouseX = event.clientX - bounds.left;
    const mouseY = event.clientY - bounds.top;

    for (const point of points) {
      const dx = mouseX - (point.x + 7.5); // point from the dot toward the mouse
      const dy = mouseY - (point.y + 7.5);
      const distance = Math.hypot(dx, dy);
      const pull = Math.min(distance, Math.max(0, 1 - distance / 65) * 35); // stop at the mouse
      const angle = Math.atan2(dy, dx);

      point.container.style.transform =
        `translate(${Math.cos(angle) * pull}px, ${Math.sin(angle) * pull}px)`;
    }
  });

  grid.addEventListener("pointerleave", () => {
    for (const point of points) {
      point.container.style.transform = ""; // return each dot to its grid position
    }
  });
}



/*****************DISPLAY NEGATIVE EMPOTIONS :: <SIX> ******************************/
function displayNegativeEmotions(resultObj) {
  const container = document.querySelector("#childOne");
  const description = document.querySelector("#Ex4_title");
  const { results, negative_moods } = resultObj;
  const NUM_COLS = 50;
  const CELL_SIZE = 20;
  const colors = [
    "#2563eb", "#b91c1c", "#64748b", "#0d9488",
    "#d97706", "#7c3aed", "#881337",
  ];

  document.querySelector("#parent-wrapper").style.background = "rgba(255,0,0,.4)";
  description.textContent = "NEGATIVE EMOTIONS";
  description.style.color = "rgb(255, 0, 85)";

  const grid = document.createElement("div");
  grid.style.position = "absolute";
  grid.style.inset = "0";
  container.replaceChildren(grid);
  container.style.height = `${(Math.ceil(results.length / NUM_COLS) + 1) * CELL_SIZE}px`;

  const points = results.map((record, i) => {
    const color = colors[negative_moods.indexOf(record.after_mood)];

    const point = new myDataPoint(
      record.dataId,
      record.day,
      record.weather,
      record.start_mood,
      record.after_mood,
      record.after_mood_strength,
      record.event_affect_strength,
      record.event_name,
      color ?? "#ff6699",
      grid,
      "point"
    );

    const x = (i % NUM_COLS) * CELL_SIZE;
    const y = (Math.floor(i / NUM_COLS) + 1) * CELL_SIZE;
    point.update(x, y); // place the dot in the default grid
    point.container.style.transition = "transform 120ms ease-out";
    return point;
  });

  grid.addEventListener("pointermove", (event) => {
    const bounds = grid.getBoundingClientRect();
    const mouseX = event.clientX - bounds.left;
    const mouseY = event.clientY - bounds.top;

    for (const point of points) {
      const dx = point.x + 7.5 - mouseX; // measure from the dot's center
      const dy = point.y + 7.5 - mouseY;
      const distance = Math.hypot(dx, dy);
      const push = Math.max(0, 1 - distance / 65) * 35; // push nearby dots farther
      const angle = Math.atan2(dy, dx);

      point.container.style.transform =
        `translate(${Math.cos(angle) * push}px, ${Math.sin(angle) * push}px)`;
    }
  });

  grid.addEventListener("pointerleave", () => {
    for (const point of points) {
      point.container.style.transform = ""; // return each dot to its grid position
    }
  });
}







function displayInCirclularPatternDynamic(resultOBj) {
  const dataPoints = [];
  const description = document.querySelector("#Ex4_title");
  const container = document.querySelector("#childOne");

  let angle = 0;
  let centerX = window.innerWidth / 2;
  let centerY = 350;
  let scalar = 300;
  let yHeight = Math.cos(angle) * scalar + centerY;

  let resultSet = resultOBj.results;
  let coloredMoods = {};

  // get the mood names from the records when the response has no mood list
  let possibleMoods = resultOBj.moods ??
    [...new Set(resultSet.map((record) => record.after_mood))];

  let possibleColors = [
    "rgba(255, 0, 157, 0.5)",
    "rgba(255, 26, 251, 0.5)",
    "rgba(51, 102, 255, 0.7)",
    "rgba(51, 245, 255, 0.4)",
    "rgba(77, 255, 124, 0.6)",
    "rgba(102, 255, 127, 0.6)",
    "rgba(189, 255, 128, 0.4)",
    "rgba(235, 255, 153, 0.3)",
    "rgba(255, 239, 179, 0.6)",
    "rgba(255, 217, 204, 0.4)",
  ];

  for (let i = 0; i < possibleMoods.length; i++) {
    coloredMoods[possibleMoods[i]] = possibleColors[i % possibleColors.length];
  }

  document.querySelector("#parent-wrapper").style.background = "rgba(255, 255, 255, 1)";
  description.textContent = "BY EVENT NAME";
  description.style.color = "rgba(43, 0, 255, 1)";

  for (let i = 0; i < resultSet.length; i++) {
    const record = resultSet[i];

    dataPoints.push(
      new myDataPoint(
        record.dataId,
        record.day,
        record.weather,
        record.start_mood,
        record.after_mood,
        record.after_mood_strength,
        record.event_affect_strength,
        record.event_name,
        coloredMoods[record.after_mood],
        container,
        "point_two"
      )
    );

    // use event affect strength as the dot's diameter in pixels
    const point = dataPoints[i];
    const strength = point.event_affect_strength;
    if (Number.isFinite(strength) && strength > 0) {
      point.container.style.width = `${strength}px`;
      point.container.style.height = `${strength}px`;
      point.container.style.borderRadius = "50%"; // keep the dot round
    }

    // draw the dots in the original circle pattern
    const xPos = Math.sin(angle) * scalar + centerX;
    const yPos = Math.cos(angle) * scalar + centerY;
    angle += 0.13;

    if (angle > 2 * Math.PI) {
      angle = 0;
      scalar -= 20;
    }

    point.update(xPos, yPos);
  }

  container.style.height = `${yHeight}px`;
}