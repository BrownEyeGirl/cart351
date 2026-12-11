# Exercise 3 Documentation 

 Exercise requirements link: https://anomalse.github.io/CART351-Fall-2026/exercises/exerciseThree.html

## Setting up the environment 
conda create --name ex3Env
conda install pip 
pip install flask 
pip install flask_pymongo
pip install dotenv

## How Queries Work 
Provides a detailed explanation for how each of the queries work.

### THREE: Select all entries in the collection where the after_mood is positive
Explanation for each line in the comments <br>
`@app.route("/three")` --> initial app route<br>
`def three():` --> function for the route <br>
`results = []` --> create an empty array to store the results <br>
`for record in mongo.db.dataStuff.find().sort("after_mood",1): ` --> iterates thru all database items, sorted by after_mood <br>
`if record["after_mood"] in positive_moods:` -->  test if the record's after mood is in the positive moods array
`results.append(record)` --> if the after_mood is positive, add it to the results 
`return({"results":results,"positive_moods":positive_moods})` --> return results array AND the helper array

### FOUR: Select all entries in the collection & sort each entry by associated event name
`@app.route("/four")` --> initial app route<br>
`def four():` --> function for the route <br>
    `results = mongo.db.dataStuff.find().sort("event_name",1)` --> gets all and sorts by event name
    `return({"results":results,"events":event_names})` --> returns the full results and the helper array of event names

### FIVE: Select all entries in the collection that occur on a Monday or a Tuesday and sort them by the event_affect_strength
`@app.route("/four")` --> initial app route<br>
`def four():` --> function for the route <br>
`results = mongo.db.dataStuff.find({"day":{"$in":days[0:2]}}).sort("event_affect_strength",1)` --> gets all that occur on monday or tuesdany and sorts by event name, then sort them by event_affect_strength <br>
`return({"results":results,"days":days[0:2]})` --> returns result array AND helper array of monday,tuesday from the days array <br>

### SIX: Select all entries in the collection where both the start_mood and after_mood fall into the negative category and sort the entries by weather.
`@app.route("/six")` --> initial app route<br>
`def six():` --> function for the route <br>
    `results = [] ` --> empty array <br>
    `for record in mongo.db.dataStuff.find().sort("weather",1):` --> loops through database, sorted by weather <br>
        `if record["start_mood"] in negative_moods and record["after_mood"] in negative_moods: ` --> if the record startmood and after mood are in helper array negative_moods, then add record to results <br>
            `results.append(record)` --> adds record to results <br>
   ` return({"results":results, "negative_moods":negative_moods})` --> pass results AND the helper array <br>


## Visualization Intention
Provides detailed explanations for the intentions behind each visualization

### Three: 
Joyful colours were used and the data is drawn towards the cursor. Sorted by after_mood. Based on defaultFunction. 
![Nice view for three](niceview/niceview3.png)

### Four: 
Sorted by event name, the diameter of each dot are scaled to their respective event_affect_strength. The colours are related to after_mood. Kind of like a firework! Based on displayInACircularPattern function. 
![Nice view for four](niceview/niceview4.png)

### Five: 
The colours are uniform and they are displayed as veins in a star. I like the disorienting nature of the points stacking, I think its appropriate for a Monday or Tuesday. 
![Nice view for five](niceview/niceview5.png)


### Six: 
Exactly the opposite of three, these negative emotions repel the mouse. Colours are applied based on after_mood, so negative after moods avoid the mouse. 
![Nice view for six](niceview/niceview6.png)


