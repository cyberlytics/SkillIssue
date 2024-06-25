import express from "express";

// Verbindung zur Datenbank auf eigener File connection.js
import db from "../db/connection.js";

// Hilft zur Umwandlung von string zur ObjectId von mongodb
import { ObjectId } from "mongodb";

// Importieren von Schemas, damit wichtiger Inhalt angegeben werden muss, bevor Field in DB gespeichert wird
import User from '../schemas/user.js'; 
import Ranking from '../schemas/ranking.js';
// Settings WIRD DOCH NICHT GEBRAUCHT, DA NIEMALS NEUE SETTINGS ERSTELLT WERDEN, ABER VLLT BEIM TESTEN NÖTIG
//import Settings from '../schemas/settings.js';
//import History from '../schemas/personal_history.js'; 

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

//get 1 USER by ID ( USE CASE: Du möchtest wissen welcher Spieler in der Lobby xyz ist )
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

// PATCH Alias OR Color from existing user, ABER NICHT BEIDES GLEICHZEITIG ( USE CASE: Spieler ändert seinen Alias ODER Farbe, aber nicht beides! )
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

//get ALL RANKINGS ( USE CASE: FALLS IM FRONTEND DIE RÄNGE DURCH ITERIERT WERDEN MÜSSEN )
router.get("/ranks", async (req, res) =>{

    let ranks=[]

    db.collection("rankings")
        .find()
        .sort({ place: 1 })
        .forEach(rank => ranks.push(rank))
        .then(() =>{
            res.status(200).send(ranks)
        })
        .catch(() => { 
            res.status(500).send({error: "Could not fetch the users."})
        })
});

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

//get Rank, für einen bestimmten Spieler ( USE CASE: Rank für einen bestimmten Spieler anzeigen, bsp. Nach seinem Namen in der Lobby )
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

// CREATE new place #Num ( USE CASE: Spieler bekommt neuen Platz in der RangListe )
router.post("/ranks", async(req, res) =>{

    try { 
        let new_rank = new Ranking ({
            users_id: req.body.users_id,
            users_region: req.body.users_region ,
            place: req.body.place,
            games: req.body.games,
            wins: req.body.wins,
            winrate: req.body.winrate 
        });

    db.collection("rankings")
        .insertOne(new_rank)
        .then(result => {
            res.status(201).send(result)
        })
        .catch(err =>{
            res.status(500).send("Could not create a new Rank")
        })} 
        catch (err) {
            console.error(err);
            res.status(500).send("Error adding Rank");
        }
});

// PATCH Ranking ( USE CASE: Spieler steigt auf oder sinkt im Rang)
// MUSS IM FRONTEND NOCH SEHR STARK BEARBEITET WERDEN, DA ES MIND. 2 SPIELER BETRIFFT!
// EVTL 2 SPIELER IM RANG WECHSELN UND DANN SORTIERVERFAHREN?
router.patch("/ranks/:id", async(req,res)=> {

    try {
        const query = { _id: new ObjectId(req.params.id) };
        const updates = {
            $set: {
                users_id: req.body.users_id,
                users_region: req.body.users_region, 
                games: req.body.games,
                wins: req.body.wins,
                winrate: req.body.winrate 
            },
        };

    if(ObjectId.isValid(req.params.id)){

        db.collection("rankings")
            .updateOne(query, updates)
            .then(result =>{
                res.status(200).send(result)
            })
            .catch(err =>{
                res.status(500).send("error: Could not update the rank")
            })
        } else{
            res.status(500).send("Not a valid ranking id")
        }}
        catch (err) {
            console.error(err);
            res.status(500).send("Error updating Ranks");
        }
        
});

// EVTL NOCH: 
//DELETE ALL RANKS ( USE CASE: ES GIBT SEASONS (3 Monate) UND JEDE SEASON GIBT ES EIN RANK RESET )
// --> ES KOMMT NICHT DAZU, DASS DIE DB VOLL IST + SPIELER HABEN EINE MOTIVATION DAS SPIEL ZU STARTEN UM SICH ERNEUT UM DEN RANG ZU KAMPFEN
// ABER BIS JETZT KEIN DELETE!


///////////////////////////////////////////////////// GAME_SETTINGS ///////////////////////////////////////////////////// 

//get Ein Objekt von GAME_SETTINGS by id ( USE CASE: Man möchte wissen welche Einstellungen zu den History's gehören )
//localhost:5050/record/settings/{id}
router.get("/settings/:id", async (req, res) =>{

    if(ObjectId.isValid(req.params.id)){

        db.collection("game_settings")
            .findOne({_id: new ObjectId(req.params.id)})
            .then(doc =>{
                res.status(200).send(doc)
            })
            .catch(err =>{
                res.status(500).send("error: Could not fetch the Game_Setting")
            })
        } else{
            res.status(500).send("Not a valid Game_Setting id")
        }
});

// MEHR USE CASES GIBT ES NICHT FÜR GAME SETTINGS.
// GAME SETTINGS HAT NUR EINE EIGENE COLLECTION, WEIL WENN WIR ES EMBEDDED
// IN USER HISTORY SPEICHERN WÜRDEN, ENSTEHE REDUNDANZ DURCH WIEDERHOLTES
// SPEICHERN VON GLEICHEN INFORMATIONEN. 

///////////////////////////////////////////////////// USER_HISTORY ///////////////////////////////////////////////////// 

//HIER WEITER MACHEN!!

//get History (Spielverläufe) von einem bestimmten Spieler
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

//get History (Spielverläufe) von einem bestimmten Spieler  && Von einem bestimmte SpielSetting!
router.get("/history/:id", async(req, res) =>{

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

// PATCH Alias OR Color from existing user, ABER NICHT BEIDES GLEICHZEITIG ( USE CASE: Spieler ändert seinen Alias ODER Farbe, aber nicht beides! )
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

export default router;
