// mongoose für die Schemas. Damit wird festgelegt wie die Elemente in der Datenbank aussehen müssen/sollen
import mongoose from 'mongoose';

const rankingSchema = new mongoose.Schema ({
    users_id: { type: mongoose.Schema.Types.ObjectId, ref: 'user', unique:true, required: true }, //unique, damit kein Spieler 2 mal im Ranking ist
    users_region: { type: String, enum: ["North America","South America", "Australia", "Europe", "Asia", "Africa", "Antarctica"], required: true},

    // unique:true erstellt nur neue ranks, wenn place/rankNummer noch nicht exisitiert. MUSS UNIQUE SEIN!
    // index= true, vereinfacht den "Rechenaufwand", wenn man die Ränge durchgehen möchte.
    place: { type: Number, required: true, unique: true, index: true }, //Kein min, da pos[-1] vllt später genutzt werden muss, um die Ränge von Spielern zu tauschen

    games: { type: Number, min:0, required: true},

    // validator, damit wins nicht größer als games sein können. 
    wins: { type: Number, min:0, validate: { validator: function(v) { return v <= this.games;}, message: props => "#Wins müssen kleiner sein als #Games"}, required: true },

    winrate: { type: Number,min:0, max:100, required: true }
}, {
    collection: 'rankings'
  });

const Ranking = mongoose.model('Ranking', rankingSchema);

export default Ranking;
