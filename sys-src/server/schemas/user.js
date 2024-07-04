// mongoose für die Schemas. Damit wird festgelegt wie die Elemente in der Datenbank aussehen müssen/sollen
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema ({
    alias: { type: String, required: true },
    region: { type: String,enum: ["North America","South America", "Australia", "Europe", "Asia", "Africa", "Antarctica"], required: false },
    ip: { type: String, required: false },
    color: { type: String, default:"Red", required: true}
}, {
    collection: 'users'
  });

const User = mongoose.model('User', userSchema);

export default User;
