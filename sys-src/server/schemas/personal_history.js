// mongoose für die Schemas. Damit wird festgelegt wie die Elemente in der Datenbank aussehen müssen/sollen
import mongoose from 'mongoose';

const historySchema = new mongoose.Schema ({

    users_id: { type: mongoose.Schema.Types.ObjectId, ref: 'user', unique:false, required: true }, //unique = false, weil 1 Spieler mehrere Spiele im HistoryVerlauf hat
    settings_id: {type: mongoose.Schema.Types.ObjectId,ref: 'user', unique: false, required: true},
    accuracy: {type: Number, min:0, max:100},
    time: {type: Number, min:0},
    date: {type: Date}

});

const History = mongoose.model('History', historySchema);

export default History;
