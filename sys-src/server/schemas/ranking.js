// mongoose für die Schemas. Damit wird festgelegt wie die Elemente in der Datenbank aussehen müssen/sollen
import mongoose from 'mongoose';

const rankingSchema = new mongoose.Schema ({
    users_id: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    users_region: { type: String, required: true},
    place: { type: Number, required: true },
    games: { type: Number, required: true },
    wins: { type: Number, required: true },
    winrate: { type: Number, required: true }
});

const Ranking = mongoose.model('Ranking', rankingSchema);

export default Ranking;
