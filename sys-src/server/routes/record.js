import express from "express";

// Verbindung zur Datenbank auf eigener File connection.js
import db from "../db/connection.js";

// Hilft zur Umwandlung von string zur ObjectId von mongodb
import { ObjectId } from "mongodb";

// Importieren von Schemas, damit wichtiger Inhalt angegeben werden muss, bevor Field in DB gespeichert wird
import User from '../schemas/user.js'; 
import Ranking from '../models/ranking.js';

// router von express wirkt als MiddleWare und übernimmt Kontrolle von Requests
// Request im Localhost -> bsp hier: localhost:5050/record/users 
const router = express.Router();

///////////////////////////////////////////////////// USERS ///////////////////////////////////////////////////// 

//get ALL USERS
router.get("/users", async (req, res) =>{

    let users=[]

    db.collection("users")
        .find()
        .sort({ alias: 1 })
        .forEach(user => users.push(user))
        .then(() =>{
            res.status(200).send(users)
        })
        .catch(() => { 
            res.status(500).send({error: "Could not fetch the users."})
        })
});

//get 1 USER by ID (USE CASE: Du möchtest wissen welcher Spieler in der Lobby xyz ist)
router.get("/users/:id", async(req, res) =>{

    if(ObjectId.isValid(req.params.id)){

    db.collection("users")
        .findOne({_id: new ObjectId(req.params.id)})
        .then(doc =>{
            res.status(200).send(doc)
        })
        .catch(err =>{
            res.status(500).send("error: Could not fetch the user")
        })
    } else{
        res.status(500).send("Not a valid user id")
    }
});

// CREATE new user ( USE CASE: Neuer Spieler ohne Token betritt unsere Seite und gibt Alias ein )
router.post("/users", async(req, res) =>{

    try {   // let user=..., um keine falschen Attribute für user zu speichern
        let new_user =  new User({

            alias: req.body.alias,
            region: req.body.region,
            ip: req.body.ip,
            color: req.body.color,
        });

    db.collection("users")
        .insertOne(new_user)
        .then(result => {
            res.status(201).send(result)
        })
        .catch(err =>{
            res.status(500).send("Could not create a new Document")
        })} 
        catch (err) {
            console.error(err);
            res.status(500).send("Error adding record");
        }
});

// DELETE existing USER ( USE CASE: Spieler-Token existiert nicht mehr )
router.delete("/users/:id", async(req, res) =>{

    try{
    if(ObjectId.isValid(req.params.id)){

        db.collection("users")
            .deleteOne({_id: new ObjectId(req.params.id)})
            .then(result =>{
                res.status(200).send(result)
            })
            .catch(err =>{
                res.status(500).send("error: Could not find the user")
            })
        } else{
            res.status(500).send("error: Not a valid user id")
        }}catch(err){
            res.status(500).send("error: Could not delete the user");
        }

});

// PATCH Alias || Color from existing user ( USE CASE: Spieler ändert seinen Alias ODER Farbe, aber nicht beides!)
router.patch("/users/:id", async(req,res)=> {

    const updates={};
    const query = { _id: new ObjectId(req.params.id) }

    if (req.body.alias) {
        updates.$set = { alias: req.body.alias };
    }

    if (req.body.color) {
        updates.$set = { color: req.body.color };
    }

    try {
    if(ObjectId.isValid(req.params.id)){

        db.collection("users")
            .updateOne(query, updates)
            .then(result =>{
                res.status(200).send(result)
            })
            .catch(err =>{
                res.status(500).send("error: Could not update the user")
            })
        } else{
            res.status(500).send("Not a valid user id")
        }}
        catch (err) {
            console.error(err);
            res.status(500).send("Error updating user");
        }
        
});

///////////////////////////////////////////////////// RANKINGS ///////////////////////////////////////////////////// 

//get ALL RANKINGS !!MIT PAGINATION!! ( USE CASE: Anzeigen der Ranks im Leaderboard)
//bsp: localhost:5050/record/ranks?p=0 für die Top 10 ranks.
//      localhost:5050/record/ranks?p=1 für die plätze 11-20
// --> Immer in 10er Schritten
router.get("/ranks", async (req, res) =>{

    const page=  req.query.p || 0
    const ranksPerPage = 10

    let ranks=[]

    db.collection("rankings")
        .find()
        .sort({ place: 1 })
        .skip(page * ranksPerPage)
        .limit(ranksPerPage)
        .forEach(rank => ranks.push(rank))
        .then(() =>{
            res.status(200).send(ranks)
        })
        .catch(() => { 
            res.status(500).send({error: "Could not fetch the users."})
        })
});

//get Rank, für einen bestimmten Spieler ( USE CASE: Rank für einen bestimmten Spieler anzeigen )
router.get("/ranks/:users_id", async(req, res) =>{

    if(ObjectId.isValid(req.params.users_id)){

    db.collection("rankings")
        .findOne({users_id: new ObjectId(req.params.users_id)})
        .then(doc =>{
            res.status(200).send(doc)   
        })
        .catch(err =>{
            res.status(500).send("error: Could not fetch the user")
        })
    } else{
        res.status(500).send("Not a valid user id")
    }
});

// CREATE new user ( USE CASE: Neuer Spieler ohne Token betritt unsere Seite und gibt Alias ein )
router.post("/users", async(req, res) =>{

    try { // let user=..., um keine falschen Attribute für user zu speichern
        let user = {
            alias: req.body.alias,
            region: req.body.region,
            ip: req.body.ip,
        };

    db.collection("users")
        .insertOne(user)
        .then(result => {
            res.status(201).send(result)
        })
        .catch(err =>{
            res.status(500).send("Could not create a new Document")
        })} 
        catch (err) {
            console.error(err);
            res.status(500).send("Error adding record");
        }
});

// DELETE existing USER ( USE CASE: Spieler-Token existiert nicht mehr )
router.delete("/users/:id", async(req, res) =>{

    if(ObjectId.isValid(req.params.id)){

        db.collection("users")
            .deleteOne({_id: new ObjectId(req.params.id)})
            .then(result =>{
                res.status(200).send(result)
            })
            .catch(err =>{
                res.status(500).send("error: Could not delete the user")
            })
        } else{
            res.status(500).send("Not a valid user id")
        }

});

// PATCH existing user ( USE CASE: Spieler ändert seinen Alias )
router.patch("/users/:id", async(req,res)=> {

    try {
        const query = { _id: new ObjectId(req.params.id) };
        const updates = {
            $set: {
                alias: req.body.alias
            },
        };

    if(ObjectId.isValid(req.params.id)){

        db.collection("users")
            .updateOne(query, updates)
            .then(result =>{
                res.status(200).send(result)
            })
            .catch(err =>{
                res.status(500).send("error: Could not update the user")
            })
        } else{
            res.status(500).send("Not a valid user id")
        }}
        catch (err) {
            console.error(err);
            res.status(500).send("Error updating user");
        }
        
});

export default router;
