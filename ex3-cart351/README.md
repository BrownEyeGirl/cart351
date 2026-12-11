# Exercise 3 Documentation 

 Exercise requirements link: https://anomalse.github.io/CART351-Fall-2026/exercises/exerciseThree.html

## Setting up the environment 
conda create --name ex3Env
conda install pip 
pip install flask 
pip install flask_pymongo
pip install dotenv

## How Queries Work 
### Three: 
> [!NOTE]
> Highlights information that users should take into account.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Crucial information necessary for users to succeed.

> [!WARNING]
> Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]
> Negative potential consequences of an action.

Explanation for each line in the comments <br>
`results = []` <font color="blue">create an empty array to store the results</font>
for record in mongo.db.dataStuff.find().sort("after_mood",1): # iterates thru all database items, sorted by after_mood 
        if record["after_mood"] in positive_moods: # test if the record's after mood is in the positive moods array
            results.append(record) # if the after_mood is positive, add it to the results 
return({"results":results,"positive_moods":positive_moods}) # return results array AND the helper array
```
# Select all entries in the collection & sort each entry by associated event name
@app.route("/four")
def four():
    results = mongo.db.dataStuff.find().sort("event_name",1) #gets all and sorts by event name
    return({"results":results,"events":event_names}) # returns the full results and the helper array of event names

# Select all entries in the collection that occur on a Monday or a Tuesday and sort them by the event_affect_strength
@app.route("/five")
def five():
    results = mongo.db.dataStuff.find({"day":{"$in":days[0:2]}}).sort("event_affect_strength",1) #gets all that occur on monday or tuesdany and sorts by event name
    return({"results":results,"days":days[0:2]})

# Select all entries in the collection where both the start_mood and after_mood fall into the negative category and sort the entries by weather.
@app.route("/six")
def six():
    results = [] 
    for record in mongo.db.dataStuff.find().sort("weather",1): 
        if record["start_mood"] in negative_moods and record["after_mood"] in negative_moods: 
            results.append(record)
    return({"results":results, "negative_moods":negative_moods}) #pass results AND the helper array


## Visualization Intention

provides a detailed explanation for how each of the queries work
provides detailed explanations for the intentions behind each visualization