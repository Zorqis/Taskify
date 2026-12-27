//jshint esversion:6

const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");


const app = express();
const items = [];
app.set('view engine', 'ejs');

app.use(bodyParser.urlencoded({extended: true}));


mongoose.connect("mongodb://localhost:27017/todolistDB");


const itemsSchema = {  //schema
  name: String
};

const listSchema  = {
  name: String,
  items: [itemsSchema]
};

const List = mongoose.model("List", listSchema);


const item1 = new Item({
  name: "Welcome to your ToDo List"
});

const item2 = new Item({
  name: "use '+' icon to add tasks"
});

const item3 = new Item({
  name: "<- click this to delete an item"
});

const defaultItems = [item1 , item2, item3];


app.get("/", async function(req, res) {
  try {
    let foundItems = await Item.find({});
    if (foundItems.length === 0) {
      await Item.insertMany(defaultItems);
      foundItems = await Item.find({}); // Re-fetch items after insertion
    }
    res.render("list", { listTitle: "Today", newListItems: foundItems });
  } catch (err) {
    console.error(err);
    res.status(500).send("An error occurred while processing your request.");
  }
});

app.post("/", async function(req, res){

  const itemName = req.body.newItem;
  const listName = req.body.list; //correspond to sumbit button in list.ejs
  const item = new Item({
    name: itemName
  });

  if (listName === "Today") {
    await item.save();
    res.redirect("/");
  } else {
    const foundList = await List.findOne({ name: listName });

    if (foundList) {
      foundList.items.push(item);
      await foundList.save();
      res.redirect("/" + listName);
    } else {
      res.status(404).send("List Not Found");
    }
  }
});

app.post("/delete", async function(req, res) {
  const checkedItemId = req.body.checkbox;

  try {
      await Item.findByIdAndDelete(checkedItemId);
      // res.sendStatus(204); // No Content
      res.redirect("/"); 
  } catch (err) {
      res.sendStatus(500); // Internal Server Error
  }
});




// app.get("/work", function(req,res){
//   res.render("list", {listTitle: "Work List", newListItems: workItems});
// });

app.get("/about", function(req, res){
  res.render("about");
});

app.listen(2000, function() {
  console.log("Server started on port 2000");
});
